'use strict';
// ============================================================
// Campaign: NEW GAME / CONTINUE / CHOOSE MISSION on the title screen, a saved game, and the story cards
// between chapters (the "tales").
//  - NEW GAME starts at Mission 1 (after the prologue) and plays the missions in order, as a win always did.
//  - The game saves itself while a NEW GAME or CONTINUE run is on: at every mission start, at every checkpoint and
//    at every win (then it points at the next mission). One slot, localStorage 'robotRumbleCampaign'.
//  - CONTINUE resumes at the saved checkpoint (3 fresh lives, the saved score), or at the start of the saved
//    mission (its tale, briefing and intro) when no checkpoint was reached yet. A campaign that won the last mission
//    points past the end: CONTINUE comes back by itself the day a new mission is added to LEVELS.
//  - NEW GAME and CONTINUE ask for the difficulty first (state 'difficulty': EXPLORER, HERO, LEGEND; src/difficulty.js).
//    The save remembers it; a save from before the levels counts as HERO. On the mission select UP / DOWN change it.
//  - Between two missions of a run the story map shows first (src/story_map.js), also on a CONTINUE to a mission's start.
//  - CHOOSE MISSION is the old free mission select; it never touches the save. Online co-op never does either.
//  - TALES[i] plays before mission i's briefing when the mission follows a win (or a NEW GAME / CONTINUE): the
//    prologue before Mission 1, Chapter 2 before the Mothership, Chapter 3 before the derby. A new mission needs no entry here; give it one
//    only for a new chapter.
// Loads after story.js and before main.js: it wraps update, draw, startGame and startMission, and the title screen
// leaves its "PRESS ENTER" line to it (screens.js asks window.CAMPAIGN). Stars, records and the best score are
// never touched. CAMPAIGN.enabled = false: the old title screen (the engine's own flow tests).
// Global: CAMPAIGN only.
// ============================================================
const CAMPAIGN = (() => {
  const KEY = 'robotRumbleCampaign', GOLD = '#ffe066', DIM = '#8a93b0', PAPER = '#f4e2b8';
  const NAMES = HEROES.map(h => h.name).join(' AND ');
  const TALES = {
    0: { chapter: 'CHAPTER 1', name: 'WHO BUILT THE ROBOTS?', art: 'home', lines: [
      'IN VIGO HILLS LIVE TWO YOUNG HEROES: ' + NAMES + '.',
      'ONE MORNING THE RADIO CRACKLES: ROBOTS IN THE JUNGLE!',
      'GRAB YOUR GEAR. THE ADVENTURE BEGINS!'] },
    4: { chapter: 'CHAPTER 2', name: 'THE HUNT FOR MEGA OGGLE', art: 'sky', lines: [
      'THE JUNGLE, THE HILLS, THE ISLAND AND THE SEA ARE SAFE.',
      'BUT THAT NIGHT GREEN LIGHTS COME DOWN OVER VIGO HILLS...',
      'THE ROBOT BUILDERS ARE UP THERE. TIME TO MEET THEM!'] },
    8: { chapter: 'CHAPTER 3', name: "THE COUNT'S GOLDEN KEY", art: 'count', lines: [
      'COUNT CLOCKFANG SOLD MEGA OGGLE ALL HIS CLOCKWORK.',
      'HIS NEW ROBOTS LOOK FOR FOUR PIECES OF A GOLDEN KEY.',
      'FIND THEM FIRST, OR HIS GREAT CLOCK WILL STOP TIME!'] }
  };
  const ITEMS = ['NEW GAME', 'CONTINUE', 'CHOOSE MISSION'];

  let on = true;
  let save = null;      // { v, level, cp, score, score0, hero, diff }: the next place to play from
  let run = false;      // this game is a NEW GAME / CONTINUE run: it keeps the save up to date
  let pick = null;      // title menu: the highlighted item
  let ask = null;       // { yes: bool } while "START OVER?" is up
  let pending = null;   // 'new' | 'continue' between the title and the hero select's Enter
  let map = null;       // { i, t }: THE STORY SO FAR, before the tale and the briefing of mission i
  let tale = null;      // { i, t } while a tale plays over a paused mission start
  let resuming = false; // the next startMission comes from CONTINUE (its tale plays)

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s === 'object' && Number.isInteger(s.level) && s.level >= 0) {
        save = { v: 1, level: s.level, cp: +s.cp || 0, score: +s.score || 0, score0: +s.score0 || 0, hero: s.hero ? 1 : 0, diff: DIFF.LEVELS[DIFF.byId(s.diff)].id };
        if (s.progress !== undefined) save.progress = s.progress;
      }
    } catch (e) { save = null; }
  }
  function store(level, cp, score, score0) {
    save = { v: 1, level, cp, score, score0, hero: G.hero ? 1 : 0, diff: DIFF.id };
    if (cp && LV.saveProgress) save.progress = LV.saveProgress();
    write();
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  load();

  const canContinue = () => !!save && save.level < LEVELS.length;
  const finished = () => !!save && save.level >= LEVELS.length;
  const missionName = i => (LEVELS[i].mission || 'MISSION ' + (i + 1)) + ': ' + (LEVELS[i].title || '');
  const blink = n => Math.floor(G.t / n) % 2 === 0;
  function idle() { G.t++; if (G.fade > 0) G.fade = Math.max(0, G.fade - 0.04); if (tap('mute')) Music.on = !Music.on; Music.update(); }

  // ---- the title menu ----
  function menuStart() {
    if (pick === null || (pick === 1 && !canContinue())) pick = canContinue() ? 1 : 0;
  }
  function move(d) {
    let k = pick;
    do { k += d; } while (k >= 0 && k < ITEMS.length && k === 1 && !canContinue());
    if (k >= 0 && k < ITEMS.length) { pick = k; Snd.select(); }
  }
  function choose() {
    if (pick === 0) {
      if (save && !ask) { ask = { yes: false }; Snd.select(); return; }
      pending = 'new'; G.level = 0;
    } else if (pick === 1) {
      pending = 'continue'; G.level = save.level; G.hero = save.hero;
    } else {
      pending = null; run = false;
      G.state = 'missions'; G.level = clamp(G.level, 0, LEVELS.length - 1); G.fade = 1; Snd.select();
      return;
    }
    toLevels();
  }
  // ---- HOW BRAVE ARE YOU?: the level of a NEW GAME, or of the saved game that goes on ----
  function toLevels() {
    if (pending === 'continue') DIFF.set(DIFF.byId(save.diff));
    ask = null; G.state = 'difficulty'; G.fade = 1; Snd.select();
  }
  function changeLevel(d) {
    const k = clamp(DIFF.level + d, 0, DIFF.LEVELS.length - 1);
    if (k !== DIFF.level) { DIFF.set(k); Snd.select(); }
  }
  function updateLevels() {
    idle();
    if (tap('left') || tap('up')) changeLevel(-1);
    if (tap('right') || tap('down')) changeLevel(1);
    if (tap('pause') || tap('quit')) { pending = null; G.state = 'title'; G.fade = 1; Snd.select(); }
    else if (tap('ok')) {
      if (pending === 'continue') { save.diff = DIFF.id; write(); }
      G.state = 'select'; G.fade = 1; Snd.select();
    }
  }
  const LOOK = [
    { col: '#2f8f57', light: '#8be0a8', lines: ['SLOWER SHOTS', 'BOSSES TIRE SOONER', 'MORE HEART GIFTS'] },
    { col: '#2f73b8', light: '#bfe3ff', lines: ['STARTS GENTLE', 'GETS HARDER WITH', 'EVERY CHAPTER'] },
    { col: '#b03a1e', light: '#ffc08a', lines: ['MORE ROBOTS', 'TOUGHER BOSSES', 'GOLD BADGE TO WIN'] }
  ];
  function levelHeroes(k, x, y, sel) {
    const one = (h, dx, o) => drawHero(HEROES[h], dx, 0, 1, { t: G.t + h * 16, aim: 'fwd', muzzle: 0, ...o });
    ctx.save(); ctx.translate(x, y); ctx.scale(2, 2);
    if (!sel) ctx.globalAlpha = 0.55;
    if (k === 0) one(0, 0, { pose: 'idle' });
    else if (k === 1) { one(0, -13, { pose: sel ? 'run' : 'idle' }); one(1, 13, { pose: sel ? 'run' : 'idle' }); }
    else one(1, 0, { pose: sel ? 'run' : 'idle', muzzle: sel && G.t % 24 < 3 ? 3 : 0 });
    ctx.restore();
  }
  function drawLevels() {
    menuBG();
    ctx.fillStyle = 'rgba(10,10,30,0.62)'; ctx.fillRect(0, 0, W, H);
    logoText('HOW BRAVE ARE YOU?', 14, 3, '#ff9a1f', '#ffe066', '#3a1200');
    DIFF.LEVELS.forEach((d, k) => {
      const L = LOOK[k], w = 136, h = 172, x = 20 + k * 152, y = 46, sel = k === DIFF.level, cx = x + w / 2;
      RO(x, y, w, h, sel ? '#1a2350' : '#12142a'); R(x, y, w, 28, sel ? L.col : '#2a2e44'); R(x, y, w, 1, sel ? L.light : '#4a5070');
      if (sel) { R(x - 2, y - 2, w + 4, 2, GOLD); R(x - 2, y + h, w + 4, 2, GOLD); R(x - 2, y, 2, h, GOLD); R(x + w, y, 2, h, GOLD); }
      text(d.name, cx, y + 7, sel ? '#ffffff' : '#a9b0c8', 2, 'center');
      levelHeroes(k, cx, y + 104, sel);
      R(x + 10, y + 105, w - 20, 1, '#3a4270');
      for (let j = 0; j < d.hearts; j++) drawHeart(Math.round(cx - d.hearts * 5 + j * 10), y + 111, 1, true);
      L.lines.forEach((s, j) => text(s, cx, y + 127 + j * 13, sel ? L.light : '#8790b0', 1, 'center'));
    });
    if (blink(25)) text('LEFT / RIGHT: CHOOSE    ENTER: GO!    ESC: BACK', W / 2, 231, '#ffffff', 1, 'center');
    R(W / 2 - 134, 244, 268, 13, 'rgba(10,10,30,0.7)');
    text(pending === 'continue' ? 'YOUR SAVED GAME GOES ON AT THIS LEVEL' : 'YOU CAN CHANGE IT WHENEVER YOU CONTINUE', W / 2, 247, '#c8d0ec', 1, 'center', null);
  }
  function updateTitle() {
    idle(); menuStart();
    if (ask) {
      if (tap('left') || tap('right') || tap('up') || tap('down')) { ask.yes = !ask.yes; Snd.select(); }
      if (tap('pause') || tap('quit')) { ask = null; Snd.select(); }
      else if (tap('ok')) { if (ask.yes) { pending = 'new'; G.level = 0; toLevels(); } else { ask = null; Snd.select(); } }
      return;
    }
    if (tap('left') || tap('up')) move(-1);
    if (tap('right') || tap('down')) move(1);
    if (tap('ok')) choose();
  }

  function drawMenu() {
    menuStart();
    if (ask) {
      RO(W / 2 - 150, 112, 300, 40, '#10122a'); R(W / 2 - 150, 112, 300, 1, GOLD); R(W / 2 - 150, 151, 300, 1, GOLD);
      text('START A NEW GAME FROM MISSION 1?', W / 2, 117, '#ffffff', 1, 'center');
      text('YOUR SAVED GAME WILL BE REPLACED', W / 2, 128, DIM, 1, 'center', null);
      for (const [s, sel, x] of [['NO', !ask.yes, W / 2 - 40], ['YES', ask.yes, W / 2 + 40]]) {
        if (sel) RO(x - 22, 138, 44, 12, 'rgba(120,50,10,0.95)');
        text(s, x, 141, sel ? GOLD : '#ffffff', 1, 'center');
      }
      return;
    }
    const cx = [W / 2 - 132, W / 2, W / 2 + 132], y = 117;
    for (let k = 0; k < ITEMS.length; k++) {
      const sel = k === pick && !ask, off = k === 1 && !canContinue(), w = 112, x = Math.round(cx[k] - w / 2);
      RO(x, y, w, 17, sel ? 'rgba(90,40,10,0.9)' : 'rgba(10,10,30,0.72)');
      if (sel) { R(x, y, w, 1, GOLD); R(x, y + 16, w, 1, GOLD); R(x, y, 1, 17, GOLD); R(x + w - 1, y, 1, 17, GOLD); }
      text(ITEMS[k], cx[k], y + 5, off ? '#5c6384' : sel ? GOLD : '#ffffff', 1, 'center');
      if (sel && blink(15)) { text('>', x - 9, y + 5, GOLD, 1, 'left'); text('<', x + w + 3, y + 5, GOLD, 1, 'left'); }
    }
    let info = '', col = '#c8d0ec';
    if (pick === 0) info = save ? 'START AGAIN FROM MISSION 1' : 'START THE STORY FROM MISSION 1';
    else if (pick === 1) info = missionName(save.level) + (save.cp ? ' - CHECKPOINT' : '') + '   ' + DIFF.LEVELS[DIFF.byId(save.diff)].name;
    else info = 'PLAY ANY MISSION YOU LIKE';
    if (pick !== 1 && finished()) { info = 'THE STORY IS COMPLETE! PLAY AGAIN ANY TIME'; col = '#8be0a8'; }
    R(W / 2 - 150, 137, 300, 11, 'rgba(10,10,30,0.6)');
    text(info, W / 2, 139, col, 1, 'center');
  }

  // ---- starting a run ----
  const baseStartGame = startGame, baseStartMission = startMission, baseBegin = beginMission;
  // a mission built anew (devStart too) closes an open map or chapter card; startMission opens its own afterwards
  beginMission = function (...a) { tale = map = null; return baseBegin(...a); };
  startGame = function () {
    DIFF.active = on;
    if (!on || !pending) { run = false; pending = null; return baseStartGame(); }
    const how = pending; pending = null; run = true;
    if (how === 'new') {
      G.score = 0; G.level = 0;
      store(0, 0, 0, 0);
      baseStartGame();
      if (TALES[0] && G.state === 'play' && LV === LEVELS[0]) { tale = { i: 0, t: 0 }; G.fade = 1; }
      return;
    }
    resume();
  };
  function resume() {
    const s = save, i = clamp(s.level, 0, LEVELS.length - 1);
    G.score = s.score;   // the hero is the one picked on the hero select (it starts on the saved one)
    if (s.cp > 0 && s.level === i) {
      // the same path as a continue after GAME OVER: the mission rebuilt at its checkpoint, no intro
      G.level = i; LV = LEVELS[i];
      beginMission(s.cp, false);
      if (LV.restoreProgress) LV.restoreProgress(s.progress);
      G.checkpoint = s.cp; G.score0 = s.score0;
      G.big = { s: 'WELCOME BACK!', t: 130 };
    } else {
      resuming = true;
      try { startMission(i); } finally { resuming = false; }
    }
  }

  startMission = function (i) {
    const chained = G.state === 'win' || G.state === 'story';
    baseStartMission(i);
    if (!on || LEVELS[i] !== LV) return;
    if (run && !G.p2) store(i, 0, G.score, G.score);
    map = run && !G.p2 && i > 0 && (chained || resuming) ? STORYMAP.open(i) : null;
    if (map) G.fade = 1;
    // a mission whose link scene opens the chapter (src/scenes.js) has no tale of its own
    if (TALES[i] && i > 0 && (chained || resuming) && !STORY.sceneFor(i)) { tale = { i, t: 0 }; G.fade = 1; }
  };

  // ---- the tales: a picture, the chapter's name, one line at a time ----
  const SLIDE = 210;
  const slideAt = (lines, t) => Math.min(lines.length - 1, Math.floor(Math.max(0, t - 24) / SLIDE));
  const slideStart = k => 24 + k * SLIDE;

  function heroPair(xa, xb, y, sc, faceIn) {
    for (let k = 0; k < 2; k++) {
      ctx.save(); ctx.translate(k ? xb : xa, y); ctx.scale(sc, sc);
      drawHero(HEROES[k], 0, 0, faceIn ? (k ? -1 : 1) : (k ? 1 : -1), { pose: 'idle', t: G.t + k * 16, aim: 'fwd', muzzle: 0, empty: true });
      ctx.restore();
    }
  }
  function menuBG() {   // Mission 1 scenery scrolling, as behind the menus (screens.js keeps its own copy private)
    const L = LEVELS[0], cx = Math.floor(G.t * 0.6) % 1400;
    L.drawBG(cx);
    ctx.save(); ctx.translate(-cx, 0); L.drawBehind(cx); L.drawGround(cx); ctx.restore();
    L.drawFront(cx);
  }
  function trophy(x, y) {   // the derby cup, bottom centre at (x, y)
    const GD = '#f1c40f', GL = '#fff3a0', GDD = '#b7950b';
    RO(x - 13, y - 24, 3, 7, GD); RO(x + 10, y - 24, 3, 7, GD); R(x - 11, y - 18, 2, 2, GD); R(x + 9, y - 18, 2, 2, GD);
    RO(x - 9, y - 26, 18, 12, GD); R(x - 9, y - 26, 18, 2, GL); R(x - 7, y - 23, 1, 6, GL); R(x + 6, y - 24, 2, 9, GDD);
    RO(x - 5, y - 14, 10, 2, GDD); RO(x - 2, y - 12, 4, 4, GDD); R(x - 2, y - 12, 1, 4, GD);
    RO(x - 8, y - 8, 16, 3, '#8a5a2b'); R(x - 8, y - 8, 16, 1, '#b07a45');
    RO(x - 11, y - 5, 22, 5, '#6b4423'); R(x - 11, y - 5, 22, 1, '#a9743f');
    R(x - 1, y - 22, 3, 3, '#fff6c2');
  }
  function artHome(t) {
    menuBG();
    ctx.fillStyle = 'rgba(8,8,24,0.25)'; ctx.fillRect(0, 0, W, H);
    heroPair(W / 2 - 40, W / 2 + 40, GROUND, 3, true);
    // the radio between them, crackling on the second line
    const rx = W / 2 - 9, ry = GROUND - 14;
    RO(rx, ry, 18, 14, '#56606e'); R(rx + 2, ry + 3, 8, 8, '#2a2e3a'); R(rx + 12, ry + 4, 4, 2, '#ffc83a'); R(rx + 12, ry + 8, 4, 2, '#d23a2a');
    R(rx + 14, ry - 10, 1, 10, '#c3cdd8');
    const k = slideAt(TALES[0].lines, t);
    if (k >= 1 && blink(8)) { for (let j = 0; j < 3; j++) { R(rx + 18 + j * 4, ry - 6 - j * 4, 2, 2, GOLD); R(rx - 4 - j * 4, ry - 6 - j * 4, 2, 2, GOLD); } }
  }
  function artWinter(t, sill) {
    // a room at night: the window full of falling snow, the derby trophy on the sill, both heroes looking out
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2140'); g.addColorStop(1, '#171126');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let y = 30; y < GROUND; y += 24) R(0, y, W, 1, 'rgba(255,255,255,0.04)');   // wallpaper lines
    const wx = 150, wy = 92, ww = 180, wh = 92;
    RO(wx - 6, wy - 6, ww + 12, wh + 12, '#5a3e2a');
    ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    const s = ctx.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, '#0d1636'); s.addColorStop(1, '#2c4a7a');
    ctx.fillStyle = s; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#e9efd0'; circ(wx + 140, wy + 22, 9); ctx.fillStyle = '#0d1636'; circ(wx + 144, wy + 19, 8);
    ctx.fillStyle = '#dfe9f7'; ctx.beginPath(); ctx.moveTo(wx, wy + wh);
    for (let x = 0; x <= ww; x += 10) ctx.lineTo(wx + x, wy + 70 + Math.sin(x * 0.05) * 7);
    ctx.lineTo(wx + ww, wy + wh); ctx.fill();
    for (let k = 0; k < 4; k++) { const hx = wx + 22 + k * 44; R(hx, wy + 62 - (k % 2) * 4, 12, 9, '#3a2a20'); R(hx + 4, wy + 65 - (k % 2) * 4, 3, 3, blink(40 + k * 7) ? '#ffc83a' : '#a07a2a'); R(hx - 1, wy + 60 - (k % 2) * 4, 14, 2, '#ffffff'); }
    const fall = Math.min(1, t / 240);   // the snow thickens as the lines go by
    for (let i = 0; i < 70 * fall; i++) {
      const sp = 0.3 + hsh(i + 140) * 0.5, x = wx + (hsh(i) * ww + Math.sin((t + i * 30) * 0.03) * 5 + ww) % ww;
      const y = wy + (hsh(i + 70) * wh + t * sp) % wh;
      R(Math.round(x), Math.round(y), hsh(i + 9) > 0.7 ? 2 : 1, hsh(i + 9) > 0.7 ? 2 : 1, '#ffffff');
    }
    ctx.restore();
    R(wx + ww / 2 - 1, wy, 3, wh, '#5a3e2a'); R(wx, wy + wh / 2 - 1, ww, 3, '#5a3e2a');
    RO(wx - 14, wy + wh + 6, ww + 28, 7, '#7a5236'); R(wx - 14, wy + wh + 6, ww + 28, 1, '#a9743f');   // the sill
    if (sill) sill(wx, wy + wh + 6); else { ctx.save(); ctx.translate(wx + 34, wy + wh + 6); ctx.scale(1.5, 1.5); trophy(0, 0); ctx.restore(); }
    if (G.t % 70 < 8) { R(wx + 26, wy + wh - 26, 1, 4, '#ffffff'); R(wx + 25, wy + wh - 25, 3, 1, '#ffffff'); }
    R(0, GROUND, W, H - GROUND, '#3a2a20'); R(0, GROUND, W, 2, '#5a4030');
    heroPair(W / 2 - 124, W / 2 + 124, GROUND, 3, true);
  }

  function artSky(t) {   // Chapter 2: home at night, green lights over the hills, both heroes at the fence looking up
    const L = LEVELS[1];
    if (L.menuBG) L.menuBG(); else menuBG();
    ctx.fillStyle = 'rgba(6,8,36,0.8)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) R(Math.floor(hsh(i) * W), 24 + Math.floor(hsh(i + 40) * 80), 1, 1, (G.t + i * 9) % 80 < 50 ? '#ffffff' : '#7a7aa0');
    const down = Math.min(1, t / 420);
    for (let k = 0; k < 3; k++) {
      const x = 120 + k * 120 + Math.sin((G.t + k * 70) * 0.02) * 12, y = 30 + k % 2 * 14 + down * 52 + Math.sin((G.t + k * 40) * 0.05) * 3;
      const g = ctx.createLinearGradient(0, y, 0, y + 74); g.addColorStop(0, 'rgba(157,255,74,0.30)'); g.addColorStop(1, 'rgba(157,255,74,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 6, y + 4); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x + 24, y + 74); ctx.lineTo(x - 24, y + 74); ctx.fill();
      ctx.fillStyle = '#0c1020'; ctx.beginPath(); ctx.ellipse(x, y, 21, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y - 4, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      for (let j = -2; j <= 2; j++) R(Math.round(x + j * 7) - 1, Math.round(y) + 1, 2, 2, Math.floor(G.t / 20 + j) % 2 ? '#9dff4a' : '#3c8a2c');
    }
    heroPair(W / 2 - 70, W / 2 + 70, GROUND, 3, true);
  }
  function artCount(t) {   // Chapter 3: the Count by the moon over his town, the key he is after still in dotted lines
    COUNT.town(G.t);
    const k = slideAt(TALES[8].lines, t), rise = clamp((t - 60) / 150, 0, 1), y = 214 + Math.round((1 - rise * rise * (3 - 2 * rise)) * 130 + Math.sin(G.t * 0.05) * 3);
    COUNT.draw(330, y, 1.35, -1, G.t);
    if (k > 0) COUNT.key(82, 118 + Math.round(Math.sin(G.t * 0.04) * 2), 1.7, [false, false, false, false]);
  }

  function drawTale() {
    const T = TALES[tale.i], t = tale.t, lines = T.lines;
    try { if (T.art === 'sky') artSky(t); else if (T.art === 'count') artCount(t); else artHome(t); } catch (err) { errorOnce(err); }
    R(0, 0, W, 22, '#0b0d1c'); R(0, 21, W, 1, '#3a4270');
    text(T.chapter, 12, 7, GOLD, 1, 'left');
    text(T.name, W - 12, 7, '#d9def5', 1, 'right', null);
    const k = slideAt(lines, t), last = k === lines.length - 1;
    if (k === 0) {   // the chapter's name, big, while the first line is up
      R(W / 2 - 130, 36, 260, 46, 'rgba(8,10,20,0.7)');
      text(T.chapter, W / 2, 42, GOLD, 2, 'center');
      text(T.name, W / 2, 62, '#ffffff', 2, 'center');
    }
    R(14, H - 34, W - 28, 22, 'rgba(8,10,20,0.82)');
    text(lines[k], W / 2, H - 27, last ? GOLD : '#e8ecff', 1, 'center');
    if (last ? blink(25) : t - slideStart(k) > 60 && blink(25)) text(last ? 'PRESS ENTER' : 'ENTER: NEXT', W / 2, H - 9, last ? GOLD : DIM, 1, 'center', null);
  }

  // ---- hooks ----
  const baseUpdate = update, baseDraw = window.draw;
  update = function () {
    if (on && map && G.state === 'play') {
      idle(); map.t++;
      if (map.t > 20 && storyKey(map.t)) { map = null; G.fade = 1; Snd.select(); }   // on to the tale or the briefing
      return;
    }
    if (on && tale && G.state === 'play') {
      idle(); tale.t++;
      const lines = TALES[tale.i].lines, k = slideAt(lines, tale.t);
      if (tale.t > 20 && storyKey(tale.t - slideStart(k))) {
        if (k < lines.length - 1) { tale.t = slideStart(k + 1); Snd.select(); }
        else if (tale.t >= slideStart(k) + 20) { tale = null; G.fade = 1; Snd.select(); }   // on to the briefing
      }
      return;
    }
    if (G.state !== 'play' && G.state !== 'pause') tale = map = null;   // a window losing focus pauses: keep the tale
    if (G.state !== 'title') { pick = null; ask = null; }
    if (on && G.state === 'title') { run = false; DIFF.active = false; updateTitle(); return; }
    if (on && G.state === 'difficulty') { updateLevels(); return; }
    if (on && pending && G.state === 'select' && (tap('pause') || tap('quit'))) { idle(); G.state = 'difficulty'; G.fade = 1; Snd.select(); return; }
    if (on && G.state === 'missions') { if (tap('up')) changeLevel(1); if (tap('down')) changeLevel(-1); }
    baseUpdate();
    // keep the save up to date during a NEW GAME / CONTINUE run (never online, never the test arena)
    if (!on || !run || !save || G.p2 || LEVELS[G.level] !== LV) return;
    if (G.state === 'win' && save.level === G.level) store(G.level + 1, 0, G.score, G.score);
    else if (G.state === 'play' && !G.intro && save.level === G.level && G.checkpoint > 0 && G.checkpoint !== save.cp) store(G.level, G.checkpoint, G.score, G.score0);
  };
  window.draw = function () {
    if (on && map && G.state === 'play') {
      STORYMAP.draw(map);
      if (G.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + G.fade.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
      return;
    }
    if (on && tale && G.state === 'play') {
      drawTale();
      if (G.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + G.fade.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
      return;
    }
    if (on && G.state === 'difficulty') {
      drawLevels();
      if (!Music.on) text('MUSIC OFF', W - 6, H - 10, '#888888', 1, 'right');
      if (G.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + G.fade.toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
      return;
    }
    baseDraw();
    if (!on) return;
    try {
      if (G.state === 'missions') {
        text('LEVEL: ' + DIFF.name, W - 20, 225, LOOK[DIFF.level].light, 1, 'right');
        text('UP / DOWN', W - 20, 238, '#c8d0ec', 1, 'right');
      }
      if (G.state === 'allclear' && run && G.endT > 60) {
        R(0, 146, W, 13, 'rgba(10,10,30,0.7)');
        text('THE END. THE CLOCK RUNS AGAIN, THANKS TO YOU!', W / 2, 149, '#8be0a8', 1, 'center');
      }
    } catch (err) { errorOnce(err); }
  };

  return {
    get enabled() { return on; }, set enabled(v) { on = !!v; if (!on) { tale = map = null; ask = null; pending = null; run = false; } },
    drawMenu, TALES, KEY, art: { winter: artWinter, heroPair, trophy },
    save: () => save, running: () => run, tale: () => tale, map: () => map, menu: () => ({ pick, ask: !!ask }),
    reload: () => { save = null; load(); pick = null; }
  };
})();
window.CAMPAIGN = CAMPAIGN;
