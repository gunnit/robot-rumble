import assert from 'node:assert/strict';
import { boot } from '../mission4/runtime.mjs';

const game=boot(9,process.env.RR_HTML||null);
const G=game.get('G');
const step=(frames,keys=[])=>game.step(frames,keys);
function until(check,limit,keys=[]) {
  for(let i=0;i<limit;i++){if(check())return;step(1,keys);}
  assert.ok(check(),'timed out waiting for '+check);
}
function arena(at,type) {
  game.start(9,at+200);step(6,['right']);
  until(()=>G.enemies.some(e=>e.type===type),120);
  return G.enemies.find(e=>e.type===type);
}
function settle(x) {
  const p=G.p;p.x=x;p.y=game.get('groundAt')(x);p.onGround=true;p.vx=0;p.vy=0;p.inv=0;
}
const damage=game.get('damageEnemy');

// The full cutscene and an early skip both put the first switch within reach.
for(const skip of [false,true]) {
  game.run('devStart({level:9,hero:1})');
  step(20);if(skip)step(1,['enter']);until(()=>!G.intro,160);
  assert.equal(G.big.s,'CATCH THAT EGG!');
}
for(const at of [400,1830]){
  const bell=arena(at,'derbyBell');
  settle(bell.x-70);G.p.facing=1;until(()=>bell.dead,100,['fire']);
  assert.equal(G.p.hearts,3);
}
// Both machines telegraph a fixed location. Start moving a quarter second after the cue.
for(const [at,type] of [[3300,'ticketPunch'],[6350,'photoFinish']]){
  const e=arena(at,type);
  settle(at+205);until(()=>e.phase==='aim',140);
  const mark=e.mark;settle(mark);step(15);step(39,['left']);assert.equal(e.mark,mark);
  until(()=>e.phase==='open',80);
  assert.equal(G.p.hearts,3,type+' late escape');
  settle(e.x-70);G.p.facing=1;until(()=>e.hp===e.max-1,60,['fire']);
  assert.equal(damage(e,99),false,'only one ring per opening');
  G.checkpoint=at;game.get('continueGame')();
  until(()=>G.enemies.some(o=>o.type===type),120);
  const again=G.enemies.find(o=>o.type===type);
  assert.equal(again.hp,again.max-1,'a continue preserves the ring');
  until(()=>again.phase==='aim',140);settle(again.mark);
  until(()=>again.phase==='open',140);assert.equal(G.p.hearts,2,'staying in the mark costs one heart');
  if(type==='ticketPunch') {
    damage(again,1);game.get('continueGame')();
    assert.ok(G.locks.find(l=>l.at===at).done,'a stamped ticket stays valid after a continue');
  }
}
// On foot, miss every chance to catch up. The net holds until the player reaches it.
game.start(9,5220);
G.props=G.props.filter(o=>o.k!=='tops');game.run('dbg.god=true');
settle(5230);step(240);assert.equal(G.winT,0);assert.equal(G.state,'play');
until(()=>G.big?.s==='SAFE IN THE NET!',280,['right','fire']);
assert.equal(G.p.ride,null);

// An eager rider can overtake early on a checkpoint start. Overtaking still earns the catch.
for (const hero of [0,1]) {
  game.start(9,3710,hero);
  let charged=false;
  for (let frame=0;frame<1100 && G.big?.s!=='CLEAN CATCH!';frame++) {
    const ride=G.p.ride, ready=ride && !ride.charge && !ride.ccd;
    const useCharge=ready && !charged;
    step(1,useCharge?['right','fire','bomb']:['right','fire']);
    charged=useCharge;
  }
  assert.equal(G.big?.s,'CLEAN CATCH!','a fast rider catches the cart before the net');
  assert.ok(G.p.x<5390 && G.p.ride);
}

// Holding Right after the shutter opens must let the baby lead through the ribbon.
const camera=arena(6350,'photoFinish');
settle(6350+290);
for(let i=0;i<3;i++) {
  until(()=>camera.phase==='open',460);
  damage(camera,1);
}
step(73,['right']);
assert.ok(G.p.x<6350+316,'hero waits at the finish until the egg hatches');
step(80,['right']);
assert.ok(G.p.x<6350+369,'the hatchling reaches the middle of the tape first');
until(()=>G.state==='win',650,['right']);

// Real jump controls reach both benches and all three ribbons. A continue cannot award a ribbon twice.
const benches=game.get('LV').plats;
for(let i=0;i<benches.length;i+=2){
  const lower=benches[i],upper=benches[i+1];game.start(9,lower.x);
  game.run('dbg.god=true');settle(lower.x-12);
  const jump=()=>game.run('pressed.KeyZ=true;keys.KeyZ=true');
  jump();step(28,['right']);game.run('keys.KeyZ=false');
  until(()=>G.p.onPlat===lower,30);
  settle(lower.x+55);G.p.y=lower.y;G.p.onPlat=lower;
  jump();step(37,['right']);game.run('keys.KeyZ=false');
  assert.ok(G.texts.some(t=>t.s==='ROSETTES 1/3'),'reachable ribbon '+i);
  const score=G.score;G.checkpoint=i===0?0:G.cam.x;game.get('continueGame')();
  settle(upper.x+42);G.p.y=upper.y;step(1);assert.equal(G.score,score);
}
assert.deepEqual(game.errors,[]);assert.deepEqual(game.warnings,[]);
console.log('PASS: starter, both switches, late escapes, single rings, checkpoints, both riders, catch net, hatchling first and all three grandstands');
