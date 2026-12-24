'use strict';
// ============================================================
// Difficulty: EXPLORER, HERO and LEGEND, chosen on NEW GAME, CONTINUE and the mission select (campaign.js draws the
// screens). Every level also gets harder from chapter to chapter (Missions 1-4, 5-8, 9-12 and later).
//  - The dials are in LEVELS_D below; each list has one number per chapter.
//  - The numbers count only in a game started from the menus. Everything else (devStart, the harness without --diff,
//    two players online) plays the missions as they were tuned: every dial 1, 3 hearts.
//  - Warnings are never shortened: a shot flies faster or slower, but it is announced for as long as before. Shots that
//    must land on a ring at a set time (bombs, rocks, eggs) and rides keep their own speed.
//  - Health is changed through the damage a robot takes, so every act, heart and checkpoint keeps its place on the
//    bar. The derby's machines count holes, not damage: they stay as they are.
// Loads before engine.js, which asks it. Notes and measured numbers: tools/difficulty/notes.md.
// Global: DIFF only.
// ============================================================
const DIFF = (() => {
  const KEY = 'robotRumbleLevel';
  // hearts: hearts of a fresh hero   shot: speed of straight shots   boss: boss health
  // tough: health of every other robot (it stays longer, so it fires more often)
  // inv: safe time after a hit       last: hearts at which the game starts to help   gap: wait between two helping hearts
  // crowd: more (0.25 = every fourth is doubled) or fewer (-0.25 = every fourth is left out) of the common robots
  // gifts: 1 = some coin boxes hold a heart, -1 = some heart boxes hold a coin
  const LEVELS_D = [
    { id: 'explorer', name: 'EXPLORER', hearts: 5, last: 2, gap: 0.7, gifts: 1, shot: [0.75, 0.8, 0.85], boss: [0.7, 0.75, 0.8], tough: [0.7, 0.75, 0.8], inv: [1.4, 1.4, 1.4], crowd: [-0.5, -0.25, -0.2] },
    { id: 'hero', name: 'HERO', hearts: 3, last: 1, gap: 1, gifts: 0, shot: [0.85, 1, 1.1], boss: [0.8, 1.05, 1.2], tough: [0.75, 1.1, 1.3], inv: [1.3, 1, 0.95], crowd: [-0.34, 0.25, 0.34] },
    { id: 'legend', name: 'LEGEND', hearts: 3, last: 1, gap: 1.6, gifts: -1, shot: [1.1, 1.2, 1.3], boss: [1.1, 1.3, 1.4], tough: [1.1, 1.4, 1.5], inv: [0.95, 0.8, 0.8], crowd: [0.25, 0.5, 0.5] }
  ];
  const HERO = 1, NEUTRAL = { hearts: 3, last: 1, gap: 1, gifts: 0, shot: 1, boss: 1, tough: 1, inv: 1, crowd: 0 };
  // Shots that only fly straight. Any other kind is timed to a ring, a jump cue or an animation of its own.
  const STRAIGHT = new Set(['laser', 'orb', 'mg', 'stinger', 'oceanBolt', 'oceanInk', 'pufferSpike', 'crabShell', 'ogring',
    'clockfangSpark', 'matriarchEcho', 'l7Spark', 'walnut10', 'spark12', 'sand13', 'batshot13']);
  // The common robots of each mission: they carry no lesson, no set piece and no prisoner, so one more or one less is safe
  const COMMON = new Set(['soldier', 'drone', 'wolf', 'bee', 'frog', 'roboctopus', 'robojelly', 'roboray', 'oggle', 'roller',
    'caveBat', 'caveRobotBat', 'quayCrab', 'coilKite', 'compy', 'derbyCompy', 'derbyReel', 'ticktock', 'skitock', 'bobble',
    'clawbot', 'rolly', 'pterodrone', 'hare12', 'drone12', 'wheel12', 'alarmo13', 'penny13']);
  const PLAIN = new Set(['t', 'x', 'y', 'cd', 'alt']);   // a spawn with any other key has a part to play: left alone

  let level = HERO, active = false;
  try { const s = localStorage.getItem(KEY), k = LEVELS_D.findIndex(d => d.id === s); if (k >= 0) level = k; } catch (e) {}
  const chapter = i => clamp(Math.floor(i / 4), 0, 2);
  // the dials of the mission being played
  function now() {
    if (!active || G.p2) return NEUTRAL;
    const d = LEVELS_D[level], c = chapter(G.level);
    return { ...d, shot: d.shot[c], boss: d.boss[c], tough: d.tough[c], inv: d.inv[c], crowd: d.crowd[c] };
  }
  // cached: the engine asks for every shot and every hit
  let cache = NEUTRAL, stamp = '';
  function dials() {
    const s = active + '/' + level + '/' + G.level + '/' + !!G.p2;
    if (s !== stamp) { stamp = s; cache = now(); }
    return cache;
  }
  function set(k) {
    level = clamp(k | 0, 0, LEVELS_D.length - 1);
    try { localStorage.setItem(KEY, LEVELS_D[level].id); } catch (e) {}
  }

  return {
    KEY, LEVELS: LEVELS_D, HERO, set, dials,
    get level() { return level; }, get name() { return LEVELS_D[level].name; },
    get active() { return active && !G.p2; }, set active(v) { active = !!v; },
    byId: id => { const k = LEVELS_D.findIndex(d => d.id === id); return k < 0 ? HERO : k; },
    get id() { return LEVELS_D[level].id; },
    hearts: () => dials().hearts,
    // is this hero down to the hearts at which a mission starts to help?
    low: p => p.hearts > 0 && p.hearts <= dials().last,
    gap: n => Math.round(n * dials().gap),
    safe: n => Math.round(n * dials().inv),
    // damage d on enemy e (a finishing blow of 90 and more stays one)
    damage(e, d) { return d >= 90 ? d : d / (ENEMY_TYPES[e.type] && ENEMY_TYPES[e.type].boss ? dials().boss : dials().tough); },
    // called once for every enemy shot, on its first frame
    shot(b) {
      const k = dials().shot;
      if (k === 1 || !STRAIGHT.has(b.k)) return;
      b.vx *= k; b.vy *= k; b.life = Math.ceil(b.life / k);
    },
    // the robots of a mission; the same ones every time, whatever the checkpoint
    spawns(list) {
      const c = dials().crowd;
      if (!c) return list;
      const every = Math.round(1 / Math.abs(c)), out = [];
      let n = 0;
      for (const s of list) {
        const plain = COMMON.has(s.t) && Object.keys(s).every(k => PLAIN.has(k));
        const turn = plain && ++n % every === 0;
        if (turn && c < 0) continue;
        out.push(s);
        if (turn) out.push({ ...s, x: s.x + 46 });
      }
      return out;
    },
    // what is in the boxes: every second coin becomes a heart, or every second heart a coin
    props(list) {
      const g = dials().gifts;
      if (!g) return list;
      const from = g > 0 ? 'coin' : 'heart', to = g > 0 ? 'heart' : 'coin';
      let n = 0;
      return list.map(o => o.item === from && ++n % 2 === 0 ? { ...o, item: to } : o);
    }
  };
})();
window.DIFF = DIFF;
