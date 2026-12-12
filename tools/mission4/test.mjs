import assert from 'node:assert/strict';
import {boot} from './runtime.mjs';
const e=boot(1,process.env.RR_HTML||null),g=e.get;
assert.ok(g('LEVELS')[3], 'Mission 4 must be registered');
const G=g('G');let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name);}
const pos=(x=1000,y=160)=>{e.start(4,x);G.p.y=y;G.p.inv=500;G.enemies=[];G.locks=[];G.big=null;G.banner=null;};
check('free vertical movement and water bounds',()=>{pos();const x=G.p.x;e.step(25,['up']);assert.ok(G.p.y<130);assert.equal(G.p.x,x);e.step(200,['up']);assert.ok(G.p.y>=50);e.step(200,['down']);assert.ok(G.p.y<=g('groundAt')(G.p.x));});
check('neutral buoyancy and normalized diagonals',()=>{pos();e.step(25,['up']);e.step(30);const y=G.p.y;e.step(60);assert.ok(Math.abs(G.p.y-y)<.1);pos();const x=G.p.x;e.step(30,['right']);const straight=G.p.x-x;pos();e.step(30,['right','up']);assert.ok(Math.abs(Math.hypot(G.p.x-x,G.p.y-160)-straight)<1);});
check('submarine Enter edges, parking and reboarding',()=>{pos(1800,155);const sub=G.props.find(o=>o.k==='oceansub');assert.ok(sub);G.p.x=sub.x;G.p.y=sub.y;e.step(1,['enter']);assert.equal(G.p.ride.type,'minisub');e.step(20,['enter']);assert.equal(G.p.ride.type,'minisub');e.step(1);e.step(1,['enter']);assert.equal(G.p.ride.type,'scuba');assert.ok(G.props.some(o=>o.k==='oceansub'));e.step(25);G.p.x=sub.x;G.p.y=sub.y;e.step(1,['enter']);assert.equal(G.p.ride.type,'minisub');});
check('vehicle destruction ejects a protected swimmer',()=>{G.p.inv=0;const r=G.p.ride;r.hp=1;g('RIDES').minisub.hurt(G.p,r);assert.equal(G.p.ride.type,'scuba');assert.ok(G.p.inv>=100);e.step(40,['up']);assert.ok(Number.isFinite(G.p.y));});
check('death and continue restore water controls',()=>{pos();G.p.hearts=1;G.p.inv=0;g('hurtPlayer')();assert.ok(G.p.dead);e.step(120);assert.equal(G.p.ride.type,'scuba');assert.ok(!G.p.dead);G.checkpoint=3400;G.state='over';g('continueGame')();e.step(2);assert.equal(G.p.ride.type,'scuba');assert.ok(G.p.y>=50);});
check('pause freezes swimmer',()=>{pos();e.step(1,['pause']);const x=G.p.x,y=G.p.y;e.step(60,['right','up']);assert.equal(G.p.x,x);assert.equal(G.p.y,y);e.step(1,['pause']);assert.equal(G.state,'play');});
check('all rescues sit at their intended depth',()=>{e.start();for(const o of G.pows){const s=g('LV').pows[o.id];assert.equal(o.y,s.y);assert.ok(g('POW_KINDS')[o.kind]);}assert.ok(new Set(G.pows.map(o=>o.y)).size>=3);});
check('reward remains collectible at rescue depth',()=>{e.start();const o=G.pows[0];G.p.x=o.x;G.p.y=o.y;g('freePow')(o);e.step(45);const it=G.items[0];assert.ok(it);assert.ok(Math.abs(it.y-o.y)<40);G.p.x=it.x;G.p.y=it.y;e.step(12);assert.ok(!G.items.includes(it));});
check('intro skip hands over swimming',()=>{g('devStart')({level:4});assert.ok(G.intro);e.step(1,['enter']);e.step(2);assert.ok(!G.intro);assert.equal(G.p.ride.type,'scuba');});
check('Mission 3 advances to 4 and 4 to Mission 5',()=>{if(e.run('typeof STORY')!=='undefined')e.run('STORY.enabled=false');e.start(3);g('toWin')();G.endT=150;e.step(1,['enter']);assert.equal(G.level,3);assert.equal(G.state,'play');e.step(1);g('toWin')();G.endT=150;e.step(1,['enter']);assert.equal(G.level,4);assert.equal(G.state,'play');});
check('boss attacks reach a swimmer on either side',()=>{for(const side of [-1,1]){pos(6100,150);const boss=g('makeEnemy')({t:'megaoctopus',x:6240});boss.x=6240;boss.state='tell';boss.timer=1;boss.cycle=1;boss.targetY=135;boss.targetX=6240+side*100;G.p.x=boss.targetX;G.eb=[];g('ENEMY_TYPES').megaoctopus.update(boss);assert.equal(Math.sign(G.eb[0].vx),side);}});
check('four areas and both vehicles render cleanly',()=>{for(const x of [500,2100,3900,5600]){e.start(4,x);e.step(180,[],true);g('draw')();}assert.deepEqual(e.errors,[]);assert.deepEqual(e.warnings,[]);});
check('the visible boarding prompt accepts one tap at its outer edge',()=>{
  pos(1800,155); G.p.x=1717;
  e.step(1,['left','enter']);
  assert.equal(G.p.ride.type,'minisub'); e.step(28,['enter']);
  assert.equal(G.p.ride.type,'minisub');
});
check('level fire misses the first fish until the swimmer dives',()=>{
  pos(160,155);
  const fish=G.pows.find(o=>o.kind==='oceanfish');
  e.step(100,['fire']); assert.equal(fish.state,'tied');
  e.step(34,['down','fire']); e.step(55,['fire']);
  assert.ok(G.freed.has(fish.id));
});
check('a diver can swim over the net and a sub can ram it once',()=>{
  pos(1895,160);
  e.step(85,['right']);assert.ok(G.p.x<1975);assert.ok(G.props.some(o=>o.k==='kelpnet'));
  e.step(50,['up']);e.step(90,['right']);assert.ok(G.p.x>2000);
  pos(1800,155);G.p.x=1800;e.step(1,['enter']);e.step(115,['right']);
  assert.equal(G.p.ride.type,'minisub');assert.ok(G.p.x>2000);
  assert.ok(!G.props.some(o=>o.k==='kelpnet'));
});
check('touch, bubbles and blasts at the dolphin cage leave the winch locked',()=>{
  pos(3670,106);const friend=G.pows.find(o=>o.kind==='oceandolphin');
  e.step(75,['fire']);e.step(1,['bomb']);e.step(70,[]);
  G.p.x=friend.x;G.p.y=friend.y;e.step(1);
  g('L4').pulse(friend.x,friend.y-20,42,8);
  assert.equal(friend.state,'tied');
  assert.equal(G.freed.size,0);
});
check('scuba enters the flooded stern, fires the winch and follows the dolphin',()=>{
  pos(3660,233);
  G.locks=[{at:4000,waves:[],done:false,active:false,t:0,queue:[]}];   // pos() clears the locks: the captain's is put back
  const friend=G.pows.find(o=>o.kind==='oceandolphin'),wreck=G.props.find(o=>o.k==='wreckwinch');
  e.step(80,['fire']);assert.ok(!wreck.open,'shots fired from outside opened the hatch');
  e.step(95,['right']);assert.ok(G.p.x>3820);assert.ok(g('L4').inHold(G.p));
  e.step(60,['right']);assert.ok(G.p.x<3885,'closed bow let the diver through');
  e.step(30,['fire']);assert.ok(wreck.open);assert.ok(G.freed.has(friend.id));
  e.step(65,['right']);assert.ok(G.p.x>3920);assert.ok(friend.x>3898);
  // the pearl is the dolphin's thanks after the INK CAPTAIN (review 2026-12), not before him
  assert.ok(!G.items.some(it=>it.k==='oceanPearl'),'pearl dropped before the captain');
  assert.equal(g('L4').pearlDue,'oceanPearl');
  G.locks[0].done=true;e.step(1);
  for(let frame=0;frame<140 && !G.p.oceanPower;frame++){
    const pearl=G.items.find(it=>it.k==='oceanPearl');assert.ok(pearl,'missing pearl after the captain');
    const actions=[];
    if(Math.abs(pearl.x-G.p.x)>4)actions.push(pearl.x>G.p.x?'right':'left');
    if(Math.abs(pearl.y-G.p.y+8)>4)actions.push(pearl.y>G.p.y-8?'down':'up');
    e.step(1,actions);
  }
  assert.ok(G.p.oceanPower>0,'missing pearl on the dolphin route');
  G.checkpoint=3400;g('continueGame')();
  assert.ok(G.props.find(o=>o.k==='wreckwinch').open);assert.ok(!G.pows.some(o=>o.kind==='oceandolphin'));
});
check('the upper deck is solid and the open hatch fits the mini-sub',()=>{
  pos(3740,125);
  g('boardRide')(G.p,{type:'minisub',hp:4});
  e.step(65,['down']);assert.ok(G.p.y<195);
  e.step(28,['right']);e.step(40,['down']);
  assert.ok(g('L4').inHold(G.p));
  e.step(1,['bomb']);e.step(38,[]);
  assert.ok(G.props.find(o=>o.k==='wreckwinch').open);
});
check('a swimmer can pass above the wreck and leave the dolphin for a replay',()=>{
  pos(3650,90); e.step(200,['right']);
  assert.ok(G.p.x>3970);assert.ok(!G.freed.size);
});
console.log(`${checks} checks passed`);
