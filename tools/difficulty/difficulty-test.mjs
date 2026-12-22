// The three levels: node tools/difficulty/difficulty-test.mjs [outDir]   (RR_GAME = the game folder; RR_HTML = a built
// index.html). The level screen, what the save keeps, what each dial does in play, the gold badge, and that everything
// started another way (devStart, two players online) plays as before. Screenshots go to outDir (default shots/).
import fs from 'node:fs';
import {boot} from '../mission4/runtime.mjs';
const out=(process.argv[2]||'tools/difficulty/shots')+'/';fs.mkdirSync(out,{recursive:true});
const e=boot(1,process.env.RR_HTML||null),g=e.get,G=g('G'),D=g('DIFF'),C=g('CAMPAIGN'),LV=()=>g('LEVELS')[G.level];let fails=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;};
const key=k=>{e.step(1,[k]);e.step(1,[]);};
const title=()=>{G.state='title';e.step(2);};
const N=g('LEVELS').length,near=(a,b)=>Math.abs(a-b)<1e-9;

// ---- the screen ----
title();key('enter');
ok(G.state==='difficulty'&&D.name==='HERO','NEW GAME asks for the level; HERO is lit the first time');
e.step(40);e.shot(out+'1-hero.png');
key('left');key('left');ok(D.name==='EXPLORER','LEFT stops at EXPLORER');e.step(30);e.shot(out+'2-explorer.png');
key('right');key('right');key('right');ok(D.name==='LEGEND','RIGHT stops at LEGEND');e.step(30);e.shot(out+'3-legend.png');
ok(e.storage[D.KEY]==='legend','the pick is remembered for the next NEW GAME');
key('pause');ok(G.state==='title','Esc: back to the title');ok(!C.save(),'nothing saved yet');
key('enter');ok(D.name==='LEGEND','NEW GAME again: LEGEND is still lit');
key('left');key('left');key('enter');ok(G.state==='select','Enter: the hero select');
key('enter');ok(G.state==='play'&&D.active&&C.save().diff==='explorer','the game runs and is saved on EXPLORER');
ok(G.p.hearts===5,'EXPLORER starts with 5 hearts');
G.intro=false;G.p.hearts=5;
// ---- CONTINUE can change it ----
title();ok(!D.active,'the title screen: the dials rest');
D.set(2);key('enter');ok(G.state==='difficulty'&&D.name==='EXPLORER','CONTINUE lights the level of the saved game, not the last one picked');
e.shot(out+'4-continue.png');key('right');key('enter');ok(C.save().diff==='hero'&&JSON.parse(e.storage[C.KEY]).diff==='hero','a new pick on CONTINUE is saved at once');
key('enter');ok(G.state==='play'&&G.p.hearts===3,'HERO starts with 3 hearts');
e.storage[C.KEY]=JSON.stringify({level:2,cp:0,score:1,score0:1,hero:0});C.reload();ok(C.save().diff==='hero','a save from before the levels counts as HERO');
// ---- the mission select ----
title();G.state='missions';e.step(2);D.set(0);key('up');ok(D.name==='HERO','mission select: UP is harder');key('down');key('down');ok(D.name==='EXPLORER','DOWN is easier');
G.level=3;e.step(30);e.shot(out+'5-missions.png');key('enter');key('enter');ok(G.state==='play'&&G.level===3&&D.active&&!C.running()&&C.save().level===2,'a free pick uses the level and leaves the save alone');

// ---- every dial, every mission ----
const start=(i,k)=>{D.set(k);g('devStart')({level:i,x:100,diff:D.LEVELS[k].id});e.step(2);};
for(let k=0;k<3;k++){
  const L=D.LEVELS[k],up=a=>a.every((v,i)=>!i||v>=a[i-1]);
  ok(up(L.shot)&&up(L.boss)&&up(L.tough)&&up(L.crowd)&&up([...L.inv].reverse()),L.name+': no dial gets easier from chapter to chapter');
}
for(const f of['shot','boss','tough','crowd'])ok([0,1,2].every(c=>D.LEVELS[0][f][c]<D.LEVELS[1][f][c]&&D.LEVELS[1][f][c]<D.LEVELS[2][f][c]),f+': EXPLORER < HERO < LEGEND in every chapter');
let bad=[];
for(let i=0;i<N;i++){
  start(i,1);const now=[];
  for(let k=0;k<3;k++){start(i,k);const s=D.spawns(LV().spawns),p=D.props(LV().props);
    if(LV().spawns.some(a=>Object.keys(a).some(q=>!['t','x','y','cd','alt'].includes(q))&&!s.includes(a)))bad.push(i+1+' lost a set piece');
    if(p.length!==LV().props.length)bad.push(i+1+' lost a box');
    now.push(s.length);if(JSON.stringify(D.spawns(LV().spawns))!==JSON.stringify(s))bad.push(i+1+' changes between checkpoints');
    e.step(120,['right']);}
  if(now[0]>now[1]||now[1]>now[2])bad.push(i+1+' robots '+now);
}
ok(!bad.length,'every mission: robots never fewer on a harder level, set pieces and boxes kept'+(bad.length?': '+bad.join(' | '):''));
// a shot, a boss and a robot
start(8+0,2);
{const t=G.level;const b={k:'laser',vx:2,vy:0,life:100};D.shot(b);const d=D.dials();ok(near(b.vx,2*d.shot)&&b.life===Math.ceil(100/d.shot),'a straight shot is faster and reaches as far');
 const r={k:'egg',vx:2,vy:0,life:100};D.shot(r);ok(r.vx===2,'a shot timed to a ring keeps its speed');
 const T=g('ENEMY_TYPES'),boss=Object.keys(T).find(q=>T[q].boss);ok(near(D.damage({type:boss},10),10/d.boss)&&near(D.damage({type:'soldier'},10),10/d.tough)&&D.damage({type:boss},99)===99,'bosses and robots take less; a finishing blow stays one');}
// ---- everything else plays as before ----
e.start(0);ok(!D.active&&D.hearts()===3&&D.damage({type:'soldier'},7)===7&&D.spawns(LV().spawns)===LV().spawns&&D.props(LV().props)===LV().props,'started without a level: nothing changes');
D.active=true;G.p2={};ok(!D.active&&D.dials().shot===1,'two players online: nothing changes');G.p2=null;
// ---- the gold badge ----
G.rec={};const win=k=>{start(0,k);G.intro=false;g('toWin')();e.step(200);};
win(1);ok(!Object.values(G.rec)[0]?.legend,'a win on HERO: no badge');
win(2);ok(Object.values(G.rec)[0]?.legend,'a win on LEGEND: the badge');
win(0);ok(Object.values(G.rec)[0]?.legend,'a later win on EXPLORER keeps it');
title();G.state='missions';G.level=0;e.step(40);e.shot(out+'6-badge.png');
ok(!e.errors.length,'no errors'+(e.errors.length?': '+String(e.errors[0]).slice(0,300):''));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
