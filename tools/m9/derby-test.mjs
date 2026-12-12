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
const course=game.get('LEVELS')[8], photo=course.locks.find(l=>l.boss).at;
const tunnel=game.get('DerbyTunnel'), parade=game.get('DerbyParade');
const jump=()=>game.run('pressed.KeyZ=true;keys.KeyZ=true');
const releaseJump=()=>game.run('keys.KeyZ=false');

// The full cutscene and an early skip both put the first switch within reach.
for(const skip of [false,true]) {
  game.run('devStart({level:9,hero:1})');
  step(25);if(skip)step(1,['enter']);until(()=>!G.intro,skip?5:380);
  assert.equal(G.big.s,'CATCH THAT EGG!');
}
for(const at of [400,1830]){
  const bell=arena(at,'derbyBell');
  settle(bell.x-70);G.p.facing=1;until(()=>bell.dead,100,['fire']);
  assert.equal(G.p.hearts,3);
  const firstScore=G.score;
  G.checkpoint=at;game.get('continueGame')();
  until(()=>G.enemies.some(e=>e.type==='derbyBell'),160);
  const resetBell=G.enemies.find(e=>e.type==='derbyBell');
  settle(resetBell.x-70);G.p.facing=1;until(()=>resetBell.dead,100,['fire']);
  assert.equal(G.score,firstScore,'reopening a bridge cannot pay twice');
}
// Both machines telegraph a fixed location. Start moving a quarter second after the cue.
for(const [at,type] of [[3300,'ticketPunch'],[photo,'photoFinish']]){
  const e=arena(at,type);
  settle(at+205);until(()=>e.phase==='aim',340);
  assert.equal(G.warnT,0,type+': the first aim waits until the WARNING band has gone');
  const mark=e.mark;settle(mark);step(15);step(39,['left']);assert.equal(e.mark,mark);
  until(()=>e.phase==='open',80);
  assert.equal(G.p.hearts,3,type+' late escape');
  settle(e.x-70);G.p.facing=1;until(()=>e.hp===e.max-1,60,['fire']);
  assert.equal(damage(e,99),false,'only one ring per opening');
  G.checkpoint=at;game.get('continueGame')();
  until(()=>G.enemies.some(o=>o.type===type),120);
  const again=G.enemies.find(o=>o.type===type);
  assert.equal(again.hp,again.max-1,'a continue preserves the ring');
  if(type==='ticketPunch') {
    until(()=>again.phase==='feed',340);
    settle(again.x+100*again.rollDir);
    until(()=>again.phase==='open',230);
    assert.equal(G.p.hearts,2,'a rolling ticket catches a stationary hero once');
    until(()=>again.phase==='feed',350);settle(again.x+100*again.rollDir);
    until(()=>again.phase==='roll'&&Math.abs(G.p.x-again.spool.x)<40,160);
    jump();step(18);releaseJump();until(()=>again.phase==='open',40);
    assert.equal(G.p.hearts,2,'a jump clears the ticket roll');
    until(()=>again.phase==='feed',350);settle(again.x+110*again.rollDir);
    G.p.facing=-again.rollDir;until(()=>again.phase==='roll',100);
    const roll=again.spool;until(()=>roll.dead,75,['fire']);
    assert.ok(Math.abs(roll.x-G.p.x)>10,'two shots tear up the approaching reel');
    until(()=>again.phase==='open',5);
    damage(again,1);
    // Hole 3, DOUBLE STAMP: two frames struck 40 frames apart, the gap between them is safe.
    until(()=>again.phase==='aim',400);
    assert.equal(again.shot,'double');assert.equal(again.frames.map(f=>f.snap).join(),'72,112');
    settle(again.mark);until(()=>again.phase==='open',160);
    assert.equal(G.p.hearts,2,'the gap between the two stamps is safe');
    damage(again,1);
    // Hole 4, RETURN TICKET: one roll from the launcher, one from the far edge, about 60 frames apart; jump each.
    until(()=>again.phase==='feed',400);
    settle(G.cam.x+240);
    const arrivals=[];let hold=0;
    for(let f=0;f<400 && again.phase!=='open';f++) {
      const p=G.p, near=again.spools.some(s=>!s.dead && !s.airborne && (p.x-s.x)*s.dir>8 && (p.x-s.x)*s.dir<34);
      if(near && p.onGround && !hold) {jump();hold=24;}
      if(hold && !--hold) releaseJump();
      const alive=again.spools.filter(s=>!s.dead).length;step(1);
      if(again.spools.filter(s=>!s.dead).length<alive) arrivals.push(G.time);
    }
    releaseJump();
    assert.equal(again.phase,'open');assert.equal(arrivals.length,2,'two ticket rolls');
    assert.ok(arrivals[1]-arrivals[0]>=45,'the two rolls arrive apart: '+(arrivals[1]-arrivals[0]));
    assert.equal(G.p.hearts,2,'jump, then jump again clears RETURN TICKET');
    damage(again,1);step(2);game.get('continueGame')();
    assert.ok(G.locks.find(l=>l.at===at).done,'a stamped ticket stays valid after a continue');
  } else {
    until(()=>again.phase==='aim',340);assert.equal(again.shot,'double');
    assert.ok(Math.abs(G.p.x-again.mark)>30,'the second shot gives the player a new position to find');
    until(()=>Math.abs(G.p.x-again.mark)<4,65,[G.p.x<again.mark?'right':'left']);
    until(()=>again.phase==='open',140);assert.equal(G.p.hearts,3,'walking to the star clears both exposures');
    until(()=>again.phase==='aim',340);settle(again.frames[0].x);
    until(()=>again.phase==='open',140);assert.equal(G.p.hearts,2,'standing inside the outer frame costs one heart');
    damage(again,1);G.checkpoint=at;game.get('continueGame')();
    until(()=>G.enemies.some(e=>e.type===type),120);
    const last=G.enemies.find(e=>e.type===type);
    until(()=>last.phase==='aim'&&last.clock===61,450);settle(last.mark);
    assert.equal(last.shot,'low');
    jump();step(1);releaseJump();until(()=>last.phase==='open',70);
    assert.equal(G.p.hearts,3,'even a short tap at the beep clears the low shot');
    until(()=>last.phase==='aim',330);settle(last.mark);
    until(()=>last.phase==='open',140);assert.equal(G.p.hearts,2,'standing inside the low frame takes a hit');
  }
}
// A loose print should say JUMP when a short press will work from the player's actual distance.
for(const distance of [54,128,220]) {
  const e=arena(photo,'photoFinish');
  until(()=>e.phase==='aim',340);step(40,['left']);until(()=>e.phase==='open',140);
  settle(e.x-distance);
  damage(e,1);
  assert.equal(game.get('DerbyMachines').hint(e),'PRINT COMING');
  until(()=>e.waves[0]?.cued,180);
  assert.equal(game.get('DerbyMachines').hint(e),'JUMP!');
  const w=e.waves[0];jump();step(22);releaseJump();until(()=>w.passed,45);
  assert.equal(G.p.hearts,3,'a short jump on the print cue clears it at distance '+distance);
}
// On foot, miss every chance to catch up. The net holds until the player reaches it.
const nearNet=5220+tunnel.length;
game.start(9,nearNet);
G.props=G.props.filter(o=>o.k!=='tops');game.run('dbg.god=true');
settle(nearNet+10);step(240);assert.equal(G.winT,0);assert.equal(G.state,'play');
until(()=>G.big?.s==='SAFE IN THE NET!',280,['right','fire']);
assert.equal(G.p.ride,null);

// An eager rider cannot catch the cart before BELLOWS (it puts on a burst and waits behind the steam valve); after the
// organ goes quiet, one charge before the net wins CLEAN CATCH!.
const organ=tunnel.entrance+660;
for (const hero of [0,1]) {
  game.start(9,3710,hero);game.run('dbg.god=true');
  let charged=false;
  for (let frame=0;frame<2000 && G.p.x<organ-60;frame++) {
    const ride=G.p.ride, ready=ride && !ride.charge && !ride.ccd;
    const useCharge=ready && !charged;
    step(1,useCharge?['right','fire','bomb']:['right','fire']);
    charged=useCharge;
    assert.ok(G.big?.s!=='CLEAN CATCH!','no catch before the Whistle Works');
  }
  assert.ok(G.p.x>=organ-60,'the rider reaches the organ');
  G.checkpoint=3785;game.get('continueGame')();game.run('dbg.god=false');
  assert.ok(!G.enemies.some(e=>e.type==='derbyBarrier'&&e.x===4140),'a demolished hurdle stays gone after a continue');
  game.start(9,organ+210,hero);G.checkpoint=organ+1;game.get('continueGame')();
  charged=false;
  for (let frame=0;frame<700 && G.big?.s!=='CLEAN CATCH!';frame++) {
    const ride=G.p.ride, ready=ride && !ride.charge && !ride.ccd;
    const useCharge=ready && !charged;
    step(1,useCharge?['right','fire','bomb']:['right','fire']);
    charged=useCharge;
  }
  assert.equal(G.big?.s,'CLEAN CATCH!','after BELLOWS a charging rider catches the cart before the net');
  assert.ok(G.p.x<5410+tunnel.length && G.p.ride);
  G.checkpoint=organ+1;game.get('continueGame')();
  until(()=>G.p.x>=organ+300,600,['right','fire']);
  assert.ok(G.big?.s!=='CLEAN CATCH!','the early-catch prize cannot be paid twice');
}

// Low exhaust launches an unmounted runner. A charging TOPS ploughs straight through it.
const vent=tunnel.entrance+255;
game.start(9,vent-35);
until(()=>!G.p.onGround,60,['right']);
assert.ok(G.p.vy<0 && G.p.hearts===3 && !G.p.ride,'steam lofts the foot route safely');
game.start(9,vent-35);
settle(G.props.find(o=>o.k==='tops').x);step(1);
assert.ok(G.p.ride);settle(vent-45);step(1,['right','bomb']);
until(()=>G.p.x>=vent+10,45,['right']);assert.ok(G.p.onGround && G.p.ride.charge>0);

// Board with ordinary controls, release Right, then hop from the moving float to each flag.
// If the float passes underneath a jump, run up and board it again.
for(const hero of [0,1]) {
  const replay=boot(7+hero,process.env.RR_HTML||null);
  replay.start(9,6585,hero);
  const state=replay.get('G'), boat=replay.get('DerbyParade'), deck=boat.deck;
  const keys=replay.get('keys'), pressed=replay.get('pressed');
  const flags=[6996,7180,7348];
  let boarded=false,coasting=0,jumpLeft=0,steerJump=false,prize=0;
  for(let f=0;f<1200;f++) {
    const p=state.p, aboard=p.onPlat===deck, flag=flags[boat.count()];
    let right=true;
    if(!boarded && aboard) {boarded=true;jumpLeft=0;}
    if(aboard) {
      right=false;
      if(flag && p.x>=flag-18 && p.x<=flag+10) {jumpLeft=9;steerJump=true;}
      else if(flag && deck.x>=7310 && p.x<flag-18) right=true;
    } else if(boarded && !p.onGround) {
      right=jumpLeft>0 && steerJump;
    } else if(p.onGround && !jumpLeft && p.x>=deck.x-8 && (!boarded || p.x<deck.x+deck.w)) {
      jumpLeft=32;
    }
    if(jumpLeft && !keys.KeyZ) pressed.KeyZ=true;
    keys.KeyZ=jumpLeft>0;if(jumpLeft)jumpLeft--;
    const x=p.x,score=state.score,count=boat.count();
    replay.step(1,right?['fire','right']:['fire']);
    if(aboard && !right && p.x>x+1) coasting++;
    if(boat.count()>count) prize+=state.score-score;
    if(boat.count()===3 && p.onPlat===deck) break;
  }
  assert.ok(coasting>=20,'a passenger can put down the controls');
  assert.equal(boat.count(),3);assert.equal(prize,750);
  assert.equal(state.p.onPlat,deck);assert.equal(state.p.hearts,3);
  const score=state.score;state.checkpoint=6620;replay.get('continueGame')();
  assert.equal(boat.count(),3);assert.equal(state.score,score);
  assert.deepEqual(replay.errors,[]);
}

// Walk past the first two balloons until backtracking is impossible. The dock
// catches them on the breeze, in reach of three jumps from the bank.
game.start(9,6585,1);
until(()=>G.p.x>=7348,1200,['right','fire']);step(180);
assert.equal(parade.count(),0);
for(const [i,x] of [7348,7391,7431].entries()) {
  until(()=>G.p.x>=x-3,100,['right']);step(6);
  jump();step(26);releaseJump();step(36);
  assert.ok(parade.count()>=i+1,'returning pennant reachable at the dock '+(i+1));
}

// Holding Right after the shutter opens must let the baby lead through the ribbon.
const camera=arena(photo,'photoFinish');
settle(photo+290);game.run('dbg.god=true');
for(let i=0;i<7;i++) {
  until(()=>camera.phase==='open',1200);
  damage(camera,1);
}
game.run('dbg.god=false');
step(73,['right']);
assert.ok(G.p.x<photo+316,'hero waits at the finish until the egg hatches');
step(80,['right']);
assert.ok(G.p.x<photo+369,'the hatchling reaches the middle of the tape first');
until(()=>G.state==='win',650,['right']);

// Real jump controls reach both benches and all three ribbons. A continue cannot award a ribbon twice.
const benches=course.plats.filter(pl=>pl!==parade.deck);
for(let i=0;i<benches.length;i+=2){
  const lower=benches[i],upper=benches[i+1];game.start(9,lower.x);
  game.run('dbg.god=true');settle(lower.x-12);
  jump();step(28,['right']);releaseJump();
  until(()=>G.p.onPlat===lower,30);
  settle(lower.x+55);G.p.y=lower.y;G.p.onPlat=lower;
  jump();step(37,['right']);releaseJump();
  assert.ok(G.texts.some(t=>t.s==='ROSETTES 1/3'),'reachable ribbon '+i);
  const score=G.score;G.checkpoint=i===0?0:G.cam.x;game.get('continueGame')();
  settle(upper.x+42);G.p.y=upper.y;step(1);assert.equal(G.score,score);
}
assert.deepEqual(game.errors,[]);assert.deepEqual(game.warnings,[]);
console.log('PASS: bridges, all camera exposures, retry rewards, both riders, musical steam, catch net, three parade pennants, winning hatchling and rosettes');
