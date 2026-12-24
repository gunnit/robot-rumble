// Story flow check: node tools/audit/story-test.mjs [outDir]  (RR_GAME = the game folder; RR_HTML = a built
// index.html to check instead of src/)
import {boot} from '../mission4/runtime.mjs';
const out=(process.argv[2]||'tools/audit/shots')+'/';
const e=boot(1,process.env.RR_HTML||null),g=e.get,G=g('G'),S=g('STORY');let fails=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;};
const enter=()=>{e.step(1,['enter']);e.step(1,[]);};
const N=S.CLUES.length,LAST=g('LEVELS.length');
ok(N===8&&LAST===13&&g('LEVELS[7].title')==='DINOSAUR VALLEY'&&g('LEVELS[9].title')==='WINTER TOY WORKS'&&g('LEVELS[10].title')==='PREHISTORIC SEAS'&&g('LEVELS[11].title')==='SKY DRAGON PARADE'&&g('LEVELS[12].title')==='MIDNIGHT CLOCK TOWER','eight case clues and five missions after them');
// mission select with 3 clues found
G.rec={0:{stars:3,best:1},1:{stars:2,best:1},2:{stars:1,best:1}};
G.state='missions';G.level=2;e.step(5);e.shot(out+'story-missions.png');
ok(S.count()===3,'the case file counts missions won (3)');
// briefing from the hero select
// passScene: Enter after the first 30 frames jumps to the last shot, Enter 31 frames later starts the mission
const passScene=()=>{for(let n=0;n<6&&S.scene();n++){e.step(31);enter();}};
G.state='select';enter();
ok(G.state==='play'&&S.briefing()&&S.briefing().i===2,'Enter on hero select opens the Mission 3 briefing');
const x0=G.p.x,t0=G.time;e.step(200);e.shot(out+'story-brief3.png');
ok(G.time===t0&&G.p.x===x0,'the mission waits under the briefing');
passScene();ok(G.state==='play'&&!S.briefing(),'Enter closes the scene that briefs Mission 3');
e.step(30);ok(G.time>t0||G.intro,'the mission (or its intro) runs after the briefing');
// a win shows the clue
g('devStart')({level:3,x:5800,god:true});g('toWin')();e.step(130);e.shot(out+'story-win3.png');
ok(G.state==='win','win screen');
enter();ok(G.state==='play'&&G.level===3&&S.briefing()&&S.briefing().i===3,'Enter on the Mission 3 win: Mission 4 briefing');
e.step(220);e.shot(out+'story-brief4.png');enter();
// every briefing draws
for(let i=0;i<LAST;i++){G.state='play';g('startMission')(i);e.step(260);e.shot(out+'story-brief'+(i+1)+'.png');ok(S.briefing()&&S.briefing().i===i,'briefing '+(i+1)+' draws');enter();}
// Mission 7's win: the tracker's trail, one line at a time, then Mission 8's briefing
G.rec={};g('devStart')({level:7,x:10100,god:true});g('toWin')();e.step(130);
enter();ok(G.state==='story'&&S.card().mode==='bridge','Enter on the Mission 7 win: the trail to the valley');
e.step(120);e.shot(out+'story-bridge-a.png');
ok(S.card().t<200,'the first line is still up after 2 s (it stays 3.5 s)');
e.step(260);ok(S.card()&&S.card().t>24+210,'the next line comes by itself');
e.shot(out+'story-bridge-b.png');
enter();e.step(5);ok(S.card()&&S.card().t>=24+420,'Enter: the last line');
enter();ok(G.state==='story','Enter right after a new line does nothing (no skipping by accident)');
e.step(30);e.shot(out+'story-bridge-c.png');enter();
ok(G.state==='play'&&G.level===7&&S.briefing()&&S.briefing().i===7,'Enter on the last line: Mission 8 with its briefing');
e.step(260);e.shot(out+'story-brief8.png');enter();ok(!S.briefing(),'Enter: the mission starts');
// Mission 8's win: the Master Switch is the clue; the ending card, then ALL MISSIONS COMPLETE
g('devStart')({level:8,x:7600,god:true});g('toWin')();e.step(130);e.shot(out+'story-win8.png');
ok(G.state==='win'&&G.rec[7]&&G.rec[7].stars>0,'Mission 8 win saves its stars (the eighth clue)');
enter();ok(G.state==='story'&&S.card().mode==='ending','Enter on the Mission 8 win: the ending card');
ok(g('Music.track')===g('TRACKS.dinodawn'),'the morning tune plays under it');
e.step(40);enter();ok(G.state==='story'&&S.card().t>=1e4,'Enter while it types: the whole message');
e.step(40);e.shot(out+'story-ending.png');enter();
ok(G.state==='play'&&G.level===8&&S.briefing()?.i===8,'the next morning opens the derby briefing');
const finishX=g('LEVELS[8].end')-100;
g('devStart')({level:9,x:finishX,god:true});g('toWin')();e.step(130);e.shot(out+'story-finish-photo.png');enter();
ok(G.state==='play'&&G.level===9&&S.briefing()?.i===9,'derby win opens the Toy Works briefing');
const C=g('typeof CAMPAIGN==="undefined"?null:CAMPAIGN');
ok(!(C&&C.tale())&&S.scene()?.i===9,'the derby win plays the scene into Mission 10 (no tale)');
e.step(260);e.shot(out+'story-brief10-after-derby.png');passScene();ok(!S.briefing()&&G.intro,'the scene ends: Mission 10 starts with its opening');
// Mission 10 (an adventure of its own, no clue) leads to Mission 11's briefing (its three keys, like Mission 10's)
g('devStart')({level:10,x:g('LEVELS[9].end')-100,god:true});g('toWin')();e.step(130);e.shot(out+'story-win10.png');
ok(G.state==='win'&&G.rec[9]?.stars>0,'Mission 10 win saves its stars');
enter();ok(G.state==='play'&&G.level===10&&S.briefing()?.i===10,'Mission 10 win opens the Mission 11 briefing');
e.step(260);e.shot(out+'story-brief11.png');passScene();ok(!S.briefing()&&G.intro,'the scene ends: Mission 11 starts with its opening');
g('toWin')();e.step(130);e.shot(out+'story-win11.png');
ok(G.state==='win'&&G.rec[10]?.stars>0,'Mission 11 win saves its stars');
enter();ok(G.state==='play'&&G.level===11&&S.briefing()?.i===11,'Mission 11 win opens the Mission 12 briefing');
e.step(260);e.shot(out+'story-brief12.png');passScene();ok(!S.briefing()&&G.intro,'Wick meets the hero');
// the Count takes the key after the parade; the Clock Tower ends the story
const winOf=n=>{g('devStart')({level:n,x:g('LEVELS['+(n-1)+'].end')-100,god:true});g('toWin')();e.step(130);},lastWin=()=>winOf(LAST);
winOf(12);e.shot(out+'story-win12.png');
ok(G.state==='win'&&G.rec[11]?.stars>0,'Mission 12 win saves its stars');
const passSnatch=()=>{for(let k=0;k<3;k++){e.step(150);e.shot(out+'story-snatch-'+k+'.png');enter();}};
enter();ok(G.state==='story'&&S.card()?.mode==='snatch','all four key pieces, clues missing: the Count still comes for the key');passSnatch();
ok(G.state==='play'&&G.level===12&&S.briefing()?.i===12,'then the Clock Tower briefing');
lastWin();e.shot(out+'story-win13.png');ok(G.rec[12]?.stars>0,'Mission 13 win saves its stars');enter();
ok(G.state==='allclear','the last mission reaches ALL MISSIONS COMPLETE');
e.step(80);ok(g('Music.track')===g('TRACKS.victory'),'the victory tune plays under the fireworks');
e.step(50);e.shot(out+'story-allclear-missing.png');enter();
ok(G.state==='title','missing clues: Enter goes to the title (no CASE CLOSED)');
for(let i=0;i<N-1;i++)G.rec[i]={stars:1,best:0};
delete G.rec[7];
g('devStart')({level:8,x:7600,god:true});g('toWin')();e.step(130);enter();
ok(S.full(),'the eighth clue completes the file');
e.step(220);enter();
ok(G.state==='story'&&S.card().mode==='epilogue','full case file: CASE CLOSED before the derby');
e.step(100);e.shot(out+'story-closed-a.png');enter();e.step(140);e.shot(out+'story-closed-b.png');enter();e.step(200);e.shot(out+'story-closed-c.png');
enter();ok(G.state==='play'&&G.level===8&&S.briefing()?.i===8,'the closed case leads to the derby briefing');
G.state='missions';G.level=7;e.step(5);e.shot(out+'story-missions-full.png');
const prior=JSON.stringify(Array.from({length:N},(_,i)=>G.rec[i]));
g('devStart')({level:9,x:finishX,god:true});g('toWin')();e.step(130);enter();
ok(G.state==='play'&&S.briefing()?.i===9,'second run: the derby leads on to the Toy Works');
ok(G.rec[8]?.stars>0 && JSON.stringify(Array.from({length:N},(_,i)=>G.rec[i]))===prior,'finish photo has its own record alongside the original eight');
enter();g('devStart')({level:10,x:g('LEVELS[9].end')-100,god:true});g('toWin')();e.step(130);enter();e.step(30);enter();g('toWin')();e.step(130);enter();e.step(30);enter();winOf(12);enter();
ok(G.state==='story'&&S.card()?.mode==='snatch','all four key pieces: the Count comes for the golden key');
passSnatch();lastWin();enter();
ok(G.state==='allclear','second run reaches ALL MISSIONS COMPLETE');
ok(G.rec[9]?.stars>0 && G.rec[10]?.stars>0 && G.rec[11]?.stars>0 && JSON.stringify(Array.from({length:N},(_,i)=>G.rec[i]))===prior,'the Toy Works, Prehistoric Seas and Sky Dragon Parade have their own records alongside the original eight');
e.step(130);enter();ok(G.state==='title','the fireworks lead back to title');
for(const i of [1,6]){
  delete G.rec[i];g('devStart')({level:i+1,god:true});g('toWin')();e.step(130);enter();
  ok(S.card()?.mode==='epilogue','a last missing clue closes the case in mission '+(i+1));
  e.step(520);enter();
  ok(i===6?S.card()?.mode==='bridge':S.briefing()?.i===i+1,'resume the campaign at the correct next scene');
}
// with the story switched off the engine's own flow is untouched (Mission 7's win goes straight to Mission 8)
S.enabled=false;g('devStart')({level:7,x:10100,god:true});g('toWin')();e.step(130);enter();
ok(G.state==='play'&&G.level===7&&!S.briefing()&&!S.card(),'story off: Mission 7 win starts Mission 8, no cards');
S.enabled=true;
ok(!e.errors.length,'no errors '+e.errors.slice(0,3).join(' | '));
ok(!e.warnings.length,'no warnings '+e.warnings.slice(0,3).join(' | '));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
