// Campaign check: node tools/campaign/campaign-test.mjs [outDir]   (RR_GAME = the game folder; RR_HTML = a built
// index.html to check instead of src/). NEW GAME, CONTINUE, CHOOSE MISSION, the save, the tales, a resume at every
// mission's every checkpoint. Screenshots go to outDir (default tools/campaign/shots).
import {boot} from '../mission4/runtime.mjs';
const out=(process.argv[2]||'tools/campaign/shots')+'/';
const e=boot(1,process.env.RR_HTML||null),g=e.get,G=g('G'),C=g('CAMPAIGN'),S=g('STORY');let fails=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;};
const key=k=>{e.step(1,[k]);e.step(1,[]);};
const N=g('LEVELS.length'),save=()=>C.save(),title=()=>{G.state='title';e.step(2);};
const toWinScreen=()=>{g('toWin')();e.step(130);};
// fresh: no save, NEW GAME highlighted, CONTINUE greyed and skipped
title();e.shot(out+'1-title-new.png');
ok(!save()&&C.menu().pick===0,'no save: NEW GAME is highlighted');
key('right');ok(C.menu().pick===2,'RIGHT skips the greyed CONTINUE to CHOOSE MISSION');
key('left');ok(C.menu().pick===0,'LEFT: back to NEW GAME');
key('enter');ok(G.state==='difficulty','NEW GAME: the level screen');key('enter');ok(G.state==='select','then the hero select');
key('right');key('enter');
ok(G.state==='play'&&G.level===0&&G.hero===1&&C.tale()&&C.tale().i===0&&S.briefing()&&S.briefing().i===0,'Enter: the prologue, with Mission 1 briefing waiting under it');
ok(C.running()&&save()&&save().level===0&&save().cp===0&&save().score===0&&save().hero===1,'the run is saved at Mission 1 as Mathias');
const x0=G.p.x;e.step(60);e.shot(out+'2-prologue-1.png');ok(G.p.x===x0,'the mission waits under the prologue');
key('enter');e.step(80);e.shot(out+'3-prologue-2.png');key('enter');e.step(30);e.shot(out+'4-prologue-3.png');
ok(C.tale(),'the prologue stays until Enter on its last line');
key('enter');ok(!C.tale()&&S.briefing()&&S.briefing().i===0,'Enter: Mission 1 briefing');
e.step(300);key('enter');ok(!S.briefing(),'Enter: Mission 1 plays');
// a checkpoint is saved
G.intro=false;G.score=500;G.checkpoint=LEVELS_X(0);e.step(1);
function LEVELS_X(i){return g('LEVELS['+i+'].sections').find(s=>s.x>0).x;}
ok(save().level===0&&save().cp===LEVELS_X(0)&&save().score===500,'a checkpoint saves the place and score ('+save().cp+')');
// the win saves the next mission
G.score=1200;toWinScreen();ok(save().level===1&&save().cp===0&&save().score===1200,'a win saves Mission 2 as next');
// quit to the title: CONTINUE is offered and highlighted
title();e.shot(out+'5-title-continue.png');
ok(!C.running()&&C.menu().pick===1,'title: CONTINUE highlighted');
key('enter');ok(G.state==='difficulty','CONTINUE: the level screen');key('enter');ok(G.state==='select'&&G.hero===1,'CONTINUE: hero select on the saved hero');
key('enter');ok(G.state==='play'&&G.level===1&&G.score===1200&&S.briefing()&&S.briefing().i===1&&C.map()?.i===1&&!C.tale(),'Mission 2 from its start, its briefing, score 1200');
e.step(90);e.shot(out+'5b-story-map.png');const m0=S.briefing().t;key('enter');ok(!C.map()&&S.briefing()&&m0===0,'Enter closes the story map; the briefing waited under it');
e.step(300);key('enter');ok(!S.briefing(),'then the briefing');
// a checkpoint in Mission 2, then GAME OVER runs out to the title: CONTINUE at the checkpoint
G.intro=false;const cp2=LEVELS_X(1);G.score=1800;G.checkpoint=cp2;e.step(1);
G.state='over';G.overT=1;e.step(2);ok(G.state==='title','GAME OVER runs out to the title');
ok(C.menu().pick===1,'CONTINUE highlighted');
key('enter');key('enter');key('enter');
ok(G.state==='play'&&G.level===1&&G.cam.x===cp2&&G.lives===3&&G.score===1800&&G.checkpoint===cp2&&!S.briefing()&&!G.intro,'CONTINUE: Mission 2 at checkpoint '+cp2+' (cam '+G.cam.x+'), 3 lives, score 1800, no briefing');
e.step(5);e.shot(out+'6-welcome-back.png');
// NEW GAME over a save asks first; NO keeps it
title();key('left');ok(C.menu().pick===0,'NEW GAME highlighted');
key('enter');ok(C.menu().ask&&G.state==='title','NEW GAME over a save: START OVER? asked');e.shot(out+'7-start-over.png');
key('enter');ok(!C.menu().ask&&G.state==='title'&&save().level===1,'NO (the default): the save stays');
key('enter');key('pause');ok(!C.menu().ask&&save().level===1,'Esc closes the question too');
// CHOOSE MISSION never touches the save
key('right');key('right');key('enter');ok(G.state==='missions','CHOOSE MISSION: the free mission select');
G.level=4;key('enter');key('enter');ok(G.state==='play'&&G.level===4&&!C.running(),'a free pick plays Mission 5 outside the campaign');
toWinScreen();ok(save().level===1&&save().cp===cp2,'its win leaves the save alone');
// the chapter 2 tale after the derby's win, inside a run
title();key('enter');key('enter');key('enter');G.intro=false;
G.level=8;g('LV=LEVELS[8]');C.running()&&g('startMission')(8);e.step(1);
if(S.briefing())key('enter');
toWinScreen();key('enter');
ok(G.state==='play'&&G.level===9&&!C.tale()&&S.scene()&&S.scene().i===9,'the derby win: the scene into the Toy Works (it opens Chapter 2; no tale)');
ok(save().level===9&&save().cp===0,'saved at Mission 10');
ok(C.map()?.i===9,'the story map first');e.step(30);key('enter');e.step(60);e.shot(out+'8-chapter2-1.png');key('enter');ok(S.scene()&&S.scene().shot===1,'Enter: the last shot (the train)');e.step(100);e.shot(out+'9-chapter2-2.png');
key('enter');ok(!S.briefing()&&G.intro,'Enter: Mission 10 with its opening');
// the last mission's win: THE END, then CONTINUE waits for a new mission
toWinScreen();ok(save().level===10&&save().cp===0,'the Toy Works win saves Mission 11 as next');
key('enter');ok(G.state==='play'&&G.level===10&&S.scene()&&S.scene().i===10&&!C.tale(),'then the scene into Mission 11 (no chapter card)');ok(C.map()?.i===10,'the story map first');e.step(30);key('enter');e.step(40);key('enter');e.step(40);key('enter');
toWinScreen();ok(save().level===11&&save().cp===0,'Prehistoric Seas saves the parade as next');
key('enter');ok(G.state==='play'&&G.level===11&&S.briefing()?.i===11,'Sky Dragon Parade briefing');ok(C.map()?.i===11,'the story map first');e.step(30);key('enter');key('enter');
toWinScreen();ok(save().level===12&&save().cp===0,'the parade saves the Clock Tower as next');
key('enter');ok(G.state==='story'&&S.card()?.mode==='snatch','all four key pieces: the Count takes the golden key');for(let k=0;k<3;k++){e.step(60);key('enter');}
ok(G.state==='play'&&G.level===12&&S.briefing()?.i===12,'then the Clock Tower briefing');ok(C.map()?.i===12,'the story map first');e.step(30);key('enter');key('enter');
ok(N===13&&G.level===N-1,'Mission 13 is the last mission');toWinScreen();ok(save().level===N,'the last win saves past the end');key('enter');
ok(G.state==='allclear','ALL MISSIONS COMPLETE');e.step(130);e.shot(out+'11-the-end.png');
key('enter');e.step(2);ok(G.state==='title'&&C.menu().pick===0,'title: nothing to continue yet');e.shot(out+'12-title-all-done.png');
g('LEVELS').push(g('LEVELS[0]'));C.reload();e.step(1);ok(C.menu().pick===1,'a new mission added: CONTINUE comes back for it');g('LEVELS').pop();C.reload();
// a save from an older page load (localStorage) is read
e.storage[C.KEY]=JSON.stringify({level:3,cp:0,score:42,score0:42,hero:0});C.reload();title();
ok(C.menu().pick===1&&save().level===3&&save().score===42,'a stored save is read back');
e.storage[C.KEY]='{broken';C.reload();ok(!save(),'a broken save is ignored');
// resume at every checkpoint of every mission
let bad=[];
for(let i=0;i<N;i++){
  for(const s of g('LEVELS['+i+'].sections')){
    if(!(s.x>0))continue;
    e.storage[C.KEY]=JSON.stringify({level:i,cp:s.x,score:7,score0:3,hero:i%2});C.reload();title();
    const n0=e.errors.length;key('enter');key('enter');key('enter');
    const good=G.state==='play'&&G.level===i&&G.cam.x===s.x&&G.score===7;
    e.step(240,['right']);
    if(!good||e.errors.length>n0||G.state!=='play'&&G.state!=='over'&&G.state!=='win')bad.push((i+1)+'@'+s.x+' '+G.state+' '+(e.errors[n0]||'').slice(0,160));
  }
}
ok(!bad.length,'CONTINUE at every checkpoint of all '+N+' missions plays 4 s without errors'+(bad.length?': '+bad.join(' | '):''));
ok(!e.errors.length,'no errors'+(e.errors.length?': '+e.errors[0].slice(0,300):''));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
