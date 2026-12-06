'use strict';
// The host runs one copy of Robot Jungle. Guest input uses the same actions as the host's keyboard.
const CoopGame = (() => {
  const bits = { left: 1, right: 2, up: 4, down: 8, jump: 16, fire: 32, bomb: 64 };
  let active = false, down = 0, edges = 0;
  function clearInput() { down = 0; edges = 0; }
  function start() {
    clearInput(); active = true;
    G.level = 0; LV = LEVELS[0]; G.hero = 0; G.score = 0;
    beginMission(0, false);
  }
  function stop() {
    if (!active) return;
    clearInput(); active = false; G.p2 = null;
    Music.stop(); G.state = 'title'; G.fade = 1;
  }
  return {
    get active() { return active; },
    start, stop, clearInput,
    setInput(heldMask, tapMask) {
      if (!active || G.state !== 'play') { clearInput(); return; }
      down = heldMask & 127; edges |= tapMask & 127;
    },
    held: action => !!(down & bits[action]),
    tapped: action => !!(edges & bits[action]),
    finishStep() { edges = 0; }
  };
})();
window.CoopGame = CoopGame;
