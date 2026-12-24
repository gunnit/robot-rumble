// Count Clockfang's story: node tools/story/count-test.mjs [outDir]   (RR_GAME = the game folder; RR_HTML = a built
// index.html). The key pieces (read from the saved stars), the story map in every spot, the chapter cards, the card where
// the Count takes the key, that none of it touches a free pick or the online game, and that nothing flashes.
import fs from 'node:fs';
import {boot} from '../mission4/runtime.mjs';
const out=(process.argv[2]||'tools/story/shots')+'/';fs.mkdirSync(out,{recursive:true});
const e=boot(1,process.env.RR_HTML||null),g=e.get,G=g('G'),C=g('CAMPAIGN'),S=g('STORY'),K=g('COUNT'),M=g('STORYMAP');let fails=0;
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;};
const key=k=>{e.step(1,[k]);e.step(1,[]);};
const N=g('LEVELS').length,stars=l=>{G.rec={};for(const i of l)G.rec[i]={stars:1,best:1};};
const win=l=>{g('devStart')({level:l,x:200,god:true});g('toWin')();e.step(130);};
const cont=l=>{e.storage[C.KEY]=JSON.stringify({level:l,cp:0,score:7,score0:3,hero:l%2});C.reload();G.state='title';e.step(2);key('enter');key('enter');key('enter');};
// the biggest number of brightness jumps in a second (a 60 x 60 block changing by a tenth of white in one frame)
const flash=n=>{let prev=null,at=[];for(let f=0;f<n;f++){e.step(1);g('draw')();const d=e.canvas.getContext('2d').getImageData(0,0,480,270).data,B=[];
  for(let by=0;by<4;by++)for(let bx=0;bx<8;bx++){let m=0;for(let y=by*60+15;y<by*60+75;y+=4)for(let x=bx*60;x<bx*60+60;x+=4){const i=(y*480+x)*4;m+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];}B.push(m/225/255);}
  if(prev&&B.some((b,i)=>Math.abs(b-prev[i])>=.1))at.push(f);prev=B;}
  return Math.max(0,...at.map(s=>at.filter(x=>x>=s&&x<s+60).length));};

stars([0,1,2,3,4,5,6,7]);ok(K.count()===0,'the eight clues are not key pieces');
stars([8,10]);ok(K.count()===2&&K.has(0)&&!K.has(1)&&K.has(2)&&!K.has(3),'an older save has the pieces of the missions it won');
stars([]);for(let i=8;i<12;i++){win(i+1);ok(K.has(i-8)&&K.count()===i-7,'Mission '+(i+1)+' leaves piece '+(i-7));e.shot(out+'win'+(i+1)+'.png');}
// the map: every mission, straight from CONTINUE
let bad=[];
for(let i=1;i<N;i++){stars([...Array(i).keys()]);cont(i);if(C.map()?.i!==i||G.level!==i||!S.briefing())bad.push(i+1);
  if(i===4||i===8)ok(C.tale()?.i===i,'Mission '+(i+1)+' opens a chapter');
  e.step(100);e.shot(out+'map'+(i+1)+'.png');key('enter');if(C.map())bad.push(i+1+' stays');
  if(C.tale())for(let k=0;k<3;k++){e.step(90);e.shot(out+'chapter'+(i+1)+'-'+k+'.png');key('enter');}
  if(C.tale())bad.push(i+1+' tale stays');}
ok(!bad.length,'the story map opens and closes before every mission'+(bad.length?': '+bad:''));
ok(M.CHAPTERS.reduce((a,c)=>a+c.n,0)===N&&M.NAMES.length===N,'the map has a place and a name for all '+N+' missions');
stars([0,1,2,3]);cont(4);ok(flash(120)<=6,'the map does not flash');key('enter');ok(flash(660)<=6,'Chapter 2 does not flash');
stars([0,1,2,3,4,5,6,7]);cont(8);key('enter');e.step(30);key('enter');ok(flash(660)<=6,'Chapter 3 does not flash');
// a free pick never sees the map
C.reload();G.state='missions';G.level=8;e.step(5);key('enter');key('enter');ok(G.state==='play'&&!C.map()&&!C.tale()&&S.briefing()?.i===8,'CHOOSE MISSION: no map, no chapter card');
win(4);key('enter');ok(C.tale()?.i===4&&!C.map(),'a free pick that wins Mission 4: Chapter 2 opens, without the map');
g('devStart')({level:4,x:1000});ok(!C.tale(),'a mission started anew closes an open chapter card');
// the Count takes the key
stars([8,9]);win(12);key('enter');ok(G.state==='play'&&G.level===12&&!S.card(),'a piece missing: no card after Mission 12');e.step(80);e.shot(out+'missing-piece.png');
stars([8,9,10]);win(12);key('enter');ok(S.card()?.mode==='snatch','all four pieces: the Count comes for the key');ok(flash(700)<=6,'the card does not flash');
key('enter');ok(G.state==='play'&&G.level===12&&S.briefing()?.i===12&&!S.card(),'then the briefing of Mission 13');
win(13);ok(K.count()===4&&!K.has(4),'Mission 13 leaves no fifth piece');e.shot(out+'win13.png');key('enter');ok(G.state==='allclear','Mission 13 leads to ALL MISSIONS COMPLETE');
win(12);key('enter');ok(S.card()?.mode==='snatch','winning Mission 12 again shows it again');
S.enabled=false;win(12);key('enter');ok(G.state==='play'&&!S.card(),'story off: no card');S.enabled=true;
ok(!e.errors.length&&!e.warnings.length,'no errors '+[...e.errors,...e.warnings].slice(0,2).join(' | '));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
