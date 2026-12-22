'use strict';
// Both missions run on the host. Advancing rebuilds the level while keeping the room and both controllers.
const CoopGame = (() => {
  const bits = { left: 1, right: 2, up: 4, down: 8, jump: 16, fire: 32, bomb: 64 };
  const rescueTicks = 60;
  let active = false, down = 0, edges = 0, helping = 0;
  function clearInput() { down = 0; edges = 0; helping = 0; }
  function updateRescue() {
    const fallen = G.p.dead ? G.p : G.p2;
    const buddy = fallen === G.p ? G.p2 : G.p;
    // The camera scrolls one way. A teammate can call for a pickup from anywhere on screen.
    if (G.state !== 'play' || G.winT || G.lives || !fallen.dead || buddy.dead || !buddy.crouch || !buddy.onGround) {
      helping = 0;
      return;
    }
    if (++helping < rescueTicks) return;
    helping = 0;
    revivePlayer(fallen, buddy.x - buddy.facing * 22, 2);
    G.texts.push({ x: buddy.x, y: buddy.y - 56, s: 'TEAM SAVE!', t: 72, c: '#8be0a8' });
    Snd.pickup();
  }
  function start() {
    clearInput(); active = true; DIFF.active = false;   // two players: the missions as tuned
    G.level = 0; LV = LEVELS[0]; G.hero = 0; G.score = 0;
    beginMission(0, false);
  }
  function hasNextMission() { return G.level === 0 && !!LEVELS[1]; }
  function finishMission() {
    if (!hasNextMission()) { start(); return; }
    // The solo campaign wraps startMission in a briefing. The team goes straight to the house.
    G.level = 1; LV = LEVELS[1];
    beginMission(0, true);
  }
  function stop() {
    if (!active) return;
    clearInput(); active = false; G.p2 = null;
    Music.stop(); G.state = 'title'; G.fade = 1;
  }
  return {
    get active() { return active; },
    get rescueProgress() { return helping / rescueTicks; },
    start, stop, clearInput, updateRescue, hasNextMission, finishMission,
    setInput(heldMask, tapMask) {
      if (!active || G.state !== 'play' || G.intro) { clearInput(); return; }
      down = heldMask & 127; edges |= tapMask & 127;
    },
    held: action => !!(down & bits[action]),
    tapped: action => !!(edges & bits[action]),
    finishStep() { edges = 0; }
  };
})();
window.CoopGame = CoopGame;
