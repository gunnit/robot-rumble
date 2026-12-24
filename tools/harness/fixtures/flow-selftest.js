// Mission flow check (title, mission select, hero select, checkpoints, continue, next mission, intro,
// all clear) on the real thirteen-mission campaign. Runs at load time and prints FLOW lines:
//   node harness.mjs sim --level 1 --frames 1 --extra fixtures/flow-selftest.js 2>&1 | grep FLOW
// (Before Mission 2 existed this ran with engine-selftest.js as a stand-in mission 2; with the real Mission 2 loaded
// that stand-in would be a third mission, so the check now runs without it.)
{
  const out = [], ok = (c, m) => out.push((c ? 'ok   ' : 'FAIL ') + m);
  const step = (n, key) => { for (let i = 0; i < n; i++) { if (key && i === 0) pressed[key] = true; update(); for (const k in pressed) delete pressed[k]; } };
  const last = LEVELS.length - 1;
  if (typeof STORY !== 'undefined') STORY.enabled = false; // this checks the engine flow; tools/audit/story-test.mjs checks the story
  if (typeof CAMPAIGN !== 'undefined') CAMPAIGN.enabled = false; // the old title screen; tools/campaign/campaign-test.mjs checks the campaign
  ok(LEVELS.map(l=>l.title).join('|') === 'ROBOT JUNGLE|VIGO HILLS|VOLCANO ISLAND|CORAL KINGDOM|ALIEN MOTHERSHIP|CLOCKFANG CAVERN|THE LAST LIGHTHOUSE|DINOSAUR VALLEY|GREAT EGGCUP DERBY|WINTER TOY WORKS|PREHISTORIC SEAS|SKY DRAGON PARADE|MIDNIGHT CLOCK TOWER', 'missions loaded: ' + LEVELS.map(l => l.title).join(', '));
  // title -> missions -> select -> play
  G.state = 'title'; step(1, 'Enter'); ok(G.state === 'missions', 'title -> missions (' + G.state + ')');
  step(1, 'ArrowRight'); ok(G.level === 1, 'right selects mission 2 (' + G.level + ')');
  for (let i = 0; i < last; i++) step(1, 'ArrowRight');
  ok(G.level === last, 'no card past the last (' + G.level + ')');
  for (let i = 0; i < last; i++) step(1, 'ArrowLeft');
  ok(G.level === 0, 'left back to mission 1 (' + G.level + ')');
  step(1, 'Enter'); ok(G.state === 'select', 'missions -> hero select');
  step(1, 'ArrowRight'); step(1, 'Enter'); ok(G.state === 'play' && G.hero === 1 && LV === LEVELS[0], 'hero select -> play mission 1 as Mathias');
  // reach a checkpoint, die, continue
  G.locks[0].done = true; G.cam.x = 1500; G.p.x = 1700; step(5); ok(G.checkpoint === 1600, 'checkpoint 1600 (' + G.checkpoint + ')');
  G.state = 'over'; G.overT = 500; step(1, 'Enter'); ok(G.state === 'play' && LV === LEVELS[0] && G.cam.x === 1600 && G.continues === 1, 'continue restarts mission 1 at 1600 (cam ' + G.cam.x + ')');
  // win -> next mission with the same hero and score
  G.score = 12345; toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 1 && LV === LEVELS[1] && G.score === 12345 && G.hero === 1 && G.lives === 3, 'win -> mission 2, score ' + G.score + ', hero ' + G.hero);
  ok(G.intro === true && G.big === null && G.p.hidden === true, 'mission 2 intro running, hero still inside the house, no MISSION START banner yet');
  step(5, 'KeyX'); ok(G.pb.length === 0, 'fire ignored during the intro');
  let n = 5;
  while (G.intro && n < 600) { step(1); n++; }
  ok(G.intro === false && !G.p.hidden && G.introDoor === 0 && G.big && /MISSION 2 START/.test(G.big.s), 'intro hands over control after ' + n + ' frames: hero outside, door shut, MISSION 2 START! showing');
  // a Mission 2 checkpoint (AREA 2), then game over and continue there
  const cp = LEVELS[1].sections[1].x;
  for (const l of G.locks) if (l.at < cp) l.done = true;
  G.cam.x = cp - 50; G.p.x = cp + 40; step(5);
  ok(G.checkpoint === cp, 'mission 2 checkpoint ' + cp + ' (' + G.checkpoint + ')');
  G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(LV === LEVELS[1] && G.cam.x === cp && !G.intro && !G.p.hidden && G.introDoor === 0, 'continue restarts mission 2 at its checkpoint ' + cp + ' (cam ' + G.cam.x + '), no intro');
  // win -> mission 3 (boat intro, MISSION 3 START!), a checkpoint there, game over and continue
  G.score = 23456; toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 2 && LV === LEVELS[2] && G.score === 23456 && G.hero === 1, 'win -> mission 3, score ' + G.score + ', hero ' + G.hero);
  ok(G.intro === true && G.p.hidden === true, 'mission 3 intro running, hero still in the boat');
  let n3 = 0, banner3 = false;
  while (G.intro && n3 < 800) { step(1); n3++; if (G.big && /MISSION 3 START/.test(G.big.s)) banner3 = true; }
  ok(G.intro === false && !G.p.hidden && banner3, 'mission 3 intro hands over control after ' + n3 + ' frames, MISSION 3 START! shown');
  const cp3 = LEVELS[2].sections[1].x;
  for (const l of G.locks) if (l.at < cp3) l.done = true;
  if (G.p.ride) G.p.ride = null;
  G.cam.x = cp3 - 50; G.p.x = cp3 + 40; G.p.y = groundAt(G.p.x); step(5);
  ok(G.checkpoint === cp3, 'mission 3 checkpoint ' + cp3 + ' (' + G.checkpoint + ')');
  G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(LV === LEVELS[2] && G.cam.x === cp3 && !G.intro && !G.p.hidden, 'continue restarts mission 3 at its checkpoint ' + cp3 + ' (cam ' + G.cam.x + '), no intro');
  // Mission 4: dive intro, four-direction controls and a checkpoint continue.
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 3 && G.hero === 1, 'mission 3 win -> mission 4 with same hero');
  ok(G.intro && G.p.ride.type === 'scuba', 'mission 4 intro equips the swimmer');
  step(1, 'Enter'); ok(!G.intro, 'mission 4 intro can be skipped');
  G.checkpoint = 3400; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(G.cam.x === 3400 && G.p.ride.type === 'scuba' && G.p.y > 50, 'mission 4 checkpoint restores swimming');
  // Mission 5 (added in this scratch copy): placeholder intro, a checkpoint continue on the hull
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 4 && LV === LEVELS[4] && G.hero === 1 && !G.p.ride, 'mission 4 win -> mission 5 with same hero, on foot');
  ok(G.intro === true && G.p.hidden === true && G.big === null, 'mission 5 intro running, hero hidden, no banner yet');
  let n5 = 0, banner5 = false;
  while (G.intro && n5 < 800) { step(1); n5++; if (G.big && /MISSION 5 START/.test(G.big.s)) banner5 = true; }
  ok(G.intro === false && !G.p.hidden && banner5 && G.p.x === 120, 'mission 5 intro hands over control after ' + n5 + ' frames, MISSION 5 START! shown');
  G.checkpoint = 3300; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(LV === LEVELS[4] && G.cam.x === 3300 && !G.intro && !G.p.hidden && G.p.y === 212, 'continue restarts mission 5 at its checkpoint 3300 (cam ' + G.cam.x + '), on the hull, no intro');
  // Mission 6 receives the campaign score and grants a Moonbow to either hero.
  const carriedScore = G.score;
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 5 && G.hero === 1 && G.score === carriedScore && G.p.weapon === 'moonbow', 'mission 5 win -> mission 6 with hero, score and Moonbow');
  step(1, 'Enter');
  ok(!G.intro && !G.p.hidden && G.p.x === LV.heroStart, 'skip Mission 6 intro and start in the grotto');
  G.checkpoint = 3400; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(G.cam.x === 3400 && !G.intro && G.p.weapon === 'moonbow', 'continue at the lantern railway with the Moonbow');
  toWin(); step(130); step(1, 'Enter');
  ok(G.level === 6 && G.hero === 1 && G.score === carriedScore && G.intro && G.p.weapon === 'signalgun', 'mission 6 win -> lighthouse with hero, score, lamp gun and storm bell');
  step(1, 'Enter');
  ok(!G.intro && !G.p.hidden && G.p.x === LV.heroStart, 'lighthouse intro hands over at Saltwind Quay');
  G.checkpoint = 3350; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(1);
  ok(G.p.ride && G.p.ride.type === 'kitePost7' && G.continues === 1, 'lighthouse continue boards the mail skiff');
  // Mission 8: the opening scene plays itself out (the hero ducks and shoots the little robot), then the two
  // checkpoints of CLUBTAIL's arena: during the fight (her cage shut), after it (TOPS waits for the hero)
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 7 && LV === LEVELS[7] && G.hero === 1 && G.score === carriedScore && G.lives === 3 && !G.p.ride, 'mission 7 win -> mission 8 with hero and score, on foot');
  ok(G.intro === true && G.big === null, 'mission 8 intro running, no MISSION START banner yet');
  let n8 = 0, banner8 = false, ducked = false, shots = 0;
  while (G.intro && n8 < 800) { step(1); n8++; if (G.p.crouch) ducked = true; shots = Math.max(shots, G.pb.length); if (G.big && /MISSION 8 START/.test(G.big.s)) banner8 = true; }
  ok(G.intro === false && banner8 && ducked && shots === 1 && G.pb.length === 0 && !G.p.crouch && !G.enemies.some(e => e.active), 'mission 8 intro hands over control after ' + n8 + ' frames: one shot from a duck, no robot left, MISSION 8 START! shown');
  G.checkpoint = L8.CLUB_AT; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(LV === LEVELS[7] && G.cam.x === L8.CLUB_AT && !G.intro && G.section === 2 && G.props.some(o => o.k === 'topscage') && !L8.cageOpen(), 'continue in CLUBTAIL\'s arena: area 3, the cage shut (cam ' + G.cam.x + ')');
  G.checkpoint = L8.CLUB_AT + 1; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(G.cam.x === L8.CLUB_AT + 1 && L8.cageOpen() && !G.props.some(o => o.k === 'topscage') && G.props.some(o => o.k === 'tops'), 'continue after CLUBTAIL: no cage, TOPS waits for the hero');
  toWin(); step(130); step(1, 'Enter');
  ok(G.level === 8 && G.intro && G.hero === 1 && G.score === carriedScore, 'Dinosaur Valley leads to the derby with the same hero and score');
  // the derby's opening has three beats since its upgrade (2026-12): wait for it, however long it runs
  let n9 = 0, egg9 = false; while (G.intro && n9 < 1500) { step(1); n9++; if (G.big?.s === 'CATCH THAT EGG!') egg9 = true; }
  for (let i = 0; i < 60 && !egg9; i++) { step(1); if (G.big?.s === 'CATCH THAT EGG!') egg9 = true; }
  ok(!G.intro && egg9, 'the starter releases the cart and hands over control (after ' + n9 + ' frames; state ' + G.state + ', big ' + G.big?.s + ')');
  G.checkpoint = 3785; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(!G.intro && G.cam.x === 3785 && G.props.some(o=>o.k === 'tops'), 'TOPS waits at the derby chase checkpoint');
  // the derby -> Winter Toy Works, and its two checkpoints after the first: the hilltop of the sled run, the Toy Works
  toWin(); step(130); step(1, 'Enter');
  // a link scene plays before Winter Toy Works and the mission has an opening (2026-12): Enter skips the scene, then
  // the opening runs out
  let n10 = 0; while ((G.state !== 'play' || G.intro) && n10 < 2500) { step(1, G.state !== 'play' && n10 % 20 === 0 ? 'Enter' : undefined); n10++; }
  ok(G.state === 'play' && G.level === 9 && LV === LEVELS[9] && G.hero === 1 && G.score === carriedScore && G.lives === 3 && !G.p.ride && !G.intro, 'the derby leads to Winter Toy Works with the same hero and score, on foot (after ' + n10 + ' frames; state ' + G.state + ', level ' + G.level + ', intro ' + G.intro + ')');
  G.checkpoint = 2000; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(LV === LEVELS[9] && G.cam.x === 2000 && G.section === 1 && !G.p.ride && !L10.run.state.started && !L10.run.state.done, 'continue at the sled run: on the hilltop, the run not begun (cam ' + G.cam.x + ')');
  G.checkpoint = 5300; G.state = 'over'; G.overT = 500; step(1, 'Enter');
  ok(G.cam.x === 5300 && G.section === 2 && !G.p.ride && L10.run.state.done && Math.abs(G.p.y - 232) < 1, 'continue in the Toy Works: the sled run is over, the hero stands on the floor (y ' + G.p.y + ')');
  // Winter Toy Works -> Prehistoric Seas, and its checkpoints: the jetty (she is put on Paddles), the cave, the lagoon
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 10 && LV === LEVELS[10] && G.hero === 1 && G.score === carriedScore && G.lives === 3 && !G.p.ride, 'the Toy Works leads to Prehistoric Seas with the same hero and score, on foot');
  G.checkpoint = L11.SEA0; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.cam.x >= L11.SEA0 && G.section === 1 && G.p.ride?.type === 'paddles11', 'continue at the sea: the hero is on Paddles (' + (G.p.ride && G.p.ride.type) + ')');
  G.checkpoint = L11.CAVE0; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.section === 2 && !G.p.ride && G.p.onGround && L11.sea.state.landed, 'continue in the cave: on foot on the rock, Paddles gone home');
  G.checkpoint = L11.LAGOON; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.section === 3 && !G.p.ride && G.p.onGround, 'continue at the lagoon: on foot');
  toWin(); step(130); step(1,'Enter');
  ok(G.level === 11 && LV === L12.level && G.hero === 1 && G.intro, 'Prehistoric Seas leads into the parade with Mathias');
  step(260);
  G.checkpoint = L12.DASH; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.section === 4 && G.p.onGround && G.p.y === groundAt(G.p.x), 'continue on the moving dragon');
  toWin(); step(130); step(1, 'Enter');
  ok(G.state === 'play' && G.level === 12 && LV === L13.level && G.hero === 1 && G.intro, 'the parade leads to the Clock Tower and its opening');
  step(420); ok(!G.intro && G.section === 0, 'the opening ends by itself');
  G.checkpoint = L13.SHAFT; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.section === 1 && L13.inShaft() && G.p.onGround, 'continue at the foot of the gear shaft');
  G.checkpoint = L13.CLOCK; G.state = 'over'; G.overT = 500; step(1, 'Enter'); step(40);
  ok(G.section === 5 && !G.p.ride && G.p.onGround, 'continue in front of the great clock');
  // last mission -> all clear -> title
  toWin(); step(130); step(1, 'Enter'); ok(G.state === 'allclear', 'last win -> ALL MISSIONS COMPLETE (' + G.state + ')');
  step(10, 'Enter'); ok(G.state === 'allclear', 'all clear waits before Enter works');
  step(130); step(1, 'Enter'); ok(G.state === 'title', 'all clear -> title (' + G.state + ')');
  draw();
  for (const s of out) console.log('FLOW ' + s);
}
