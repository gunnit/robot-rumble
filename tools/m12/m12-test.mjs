import {boot} from '../mission4/runtime.mjs';
import assert from 'node:assert/strict';
const e=boot(13,process.env.RR_HTML),g=e.get,G=g('G'),m=g('L12'),S=m.s,lv=m.level;
let checks=0;
function check(v,label){assert.ok(v,label);console.log('ok',++checks,label);}
function startAt(cp){
  g('devStart')({level:12,x:cp+201.6,hero:1,god:true});
  // Start directly at the checkpoint, including a lock exactly at that coordinate.
  g('beginMission')(cp,false);G.checkpoint=cp;G.banner=G.big=null;
}
const step=(n=1,actions=[])=>e.step(n,actions);
function jump(on){
  if(on)e.run('if(!keys.KeyZ)pressed.KeyZ=true;keys.KeyZ=true;');
  else e.run('keys.KeyZ=false;delete pressed.KeyZ;');
}
const until=(test,limit)=>{for(let i=0;i<limit&&!test();i++)step();assert.ok(test(),'Timed out at '+G.p.x);};
const loaded=new Set([...lv.spawns,...lv.locks.flatMap(l=>l.waves)].map(v=>v.t));
check(lv.sections.length===6&&lv.pows.length===6&&loaded.size===17,'six scenes, six notes and seventeen encounters');
g('devStart')({level:12,hero:0});
step(50);check(G.intro&&G.time===0,'skippable harbour entrance, no enemies attack');
step(1,['enter']);check(!G.intro&&G.p.hearts===3,'Enter starts play safely');
startAt(0);
for(const id of Object.keys(m.kinds)){
  const type=id+'12';
  G.eb=[];G.enemies=[];S.attackAt=-1;G.p.x=125;
  const foe=g('makeEnemy')({x:207,t:type});G.enemies.push(foe);
  until(()=>foe.state==='tell',150);
  check(loaded.has(type)&&g('ENEMY_TYPES')[type].contact(foe)==='none'&&G.eb.length===0,type+' warns before attacking');
  step(40);check(foe.state==='tell'&&!G.eb.length,type+' gives at least 40 frames to move');
  until(()=>foe.state==='strike',80);
  e.run('draw()');
}
for(const side of [-1,1]){
  startAt(0);G.enemies=[];G.p.x=side<0?8:472;
  const foe=g('makeEnemy')({x:side<0?-16:496,t:'kite12'});foe.active=true;G.enemies.push(foe);
  until(()=>foe.state==='tell',140);
  check(foe.x>G.cam.x+25&&foe.x<G.cam.x+455,'edge entrants move on screen before attacking');
}
startAt(m.SWING);G.enemies=[];G.p.x=2195;
jump(true);step(10);check(!S.swing,'a normal short jump stays a jump');
step(15);check(S.swing?.a===2250&&G.p.y<198,'holding jump catches the lantern');
const x=G.p.x;
jump(false);step(9,['right']);check(!S.swing&&G.p.x>x+19,'release carries momentum');
step(100);check(G.p.onGround&&G.p.hearts===3,'the safety net catches a missed landing');
startAt(m.FAN);G.p.x=m.FAN+204;
const boss=()=>G.enemies.find(v=>g('ENEMY_TYPES')[v.type].boss);
until(()=>boss()?.state==='tell',300);
check(boss().move==='gust','Fanfare warns before her gust');
jump(true);step(20);const anchor=S.swing?.a;
check(anchor!==undefined,'catch on the first gust warning');
step(72);check(S.swing?.a===anchor&&S.wind&&boss().state==='attack','held rope stays attached through the gust');
jump(false);step();check(!S.swing,'the rope always releases');
startAt(m.DASH);G.enemies=[];
const y=G.p.y;step(35);
check(G.p.onGround&&G.p.y===g('groundAt')(G.p.x)&&G.p.y!==y,'ride the moving dragon surface');
g('dbg').god=false;
G.p.x=m.clamps[0];G.p.y=g('groundAt')(G.p.x);
step();check(G.p.hearts===2&&S.spent.has(m.clamps[0]),'a clamp closes only once');
step(120);check(G.p.hearts===2,'waiting on a spent clamp is safe');
startAt(m.MASK);G.p.x=m.MASK+192;
until(()=>boss()?.state==='tell',320);
const b=boss();
for(let act=0;act<3;act++){
  until(()=>b.act===act&&b.state==='rest',500);
  check(b.y>0&&b.hp>0,'Brassjaw opens lock '+(act+1));
  g('damageEnemy')(b,5000);
  if(act<2)check(b.hp>0&&!b.dying,'burst damage cannot skip a lock');
  step();
}
until(()=>G.state==='win',370);
check(G.freed.size===0&&G.rec[11].stars>=1,'a child can save the dragon with missed notes');
// An old save pointing one past Prehistoric Seas must lead to the new briefing.
const C=g('CAMPAIGN'),story=g('STORY');
const key=()=>{step(1,['enter']);step();};
e.storage[C.KEY]=JSON.stringify({v:1,level:11,cp:0,hero:1,score:1234,score0:1234});
C.reload();G.state='title';step(2);key();key();
check(story.briefing()?.i===11&&G.hero===1&&G.score===1234,'old completed campaign unlocks the parade');
step(235);key();step(250);
g('freePow')(G.pows[0]);G.checkpoint=708;step(2);
check(C.save().progress?.[0]===0,'checkpoint saves the instrument');
const save=JSON.stringify(C.save());
C.reload();G.state='title';step(2);key();key();
check(G.checkpoint===708&&G.freed.has(0)&&!G.pows.some(o=>o.id===0),'resume restores the band without duplicate notes');
check(JSON.stringify(C.save())===save,'resuming alone does not rewrite the save');
check(!e.errors.length&&!e.warnings.length,'no errors or warnings '+e.errors.join(' ')+e.warnings.join(' '));
