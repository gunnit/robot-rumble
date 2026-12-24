// What a child meets in Mission 13: node tools/m13/m13-test.mjs [part 1|2|3]   (RR_GAME = the game folder, RR_HTML = a built file)
//   1 the robots and the bells   2 the climb, the pendulums, the hall, the flight, saving   3 the Count, his countdown, the end
import {boot} from '../mission4/runtime.mjs';
import {play} from './pilot.mjs';
const part=+process.argv[2]||0,e=boot(13,process.env.RR_HTML||null),g=e.get,G=g('G'),L=g('L13'),S=L.s,lv=L.level,keys=g('keys'),D=g('DIFF');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m);};
const run=c=>e.run(c),step=(k,a)=>e.step(k,a),foe=t=>G.enemies.find(q=>q.type===t&&!q.dead);
const press=()=>run('keys.KeyZ=true;pressed.KeyZ=true'),release=()=>{keys.KeyZ=false;};
const start=(x,god=false)=>{g('devStart')({level:13,x,hero:0,god});release();S.tt=0;};
const at=cp=>{g('devStart')({level:13,x:Math.max(100,cp),hero:0});g('beginMission')(cp,false);G.checkpoint=cp;G.banner=G.big=null;release();};
const until=(f,max=600,a=[])=>{for(let i=0;i<max;i++){if(f())return true;step(1,a);}return f();};
// one robot, the hero in front of it; plan(t, robot) gives the keys ('z' = a jump). Returns the hearts lost in one attack.
function duel(type,dist,plan,o={}){
  start(1180);step(2);G.enemies=[];G.eb=[];G.props=[];G.locks=[];run('LV.spawns&&0');G.p.x=1100;G.p.y=226;G.p.inv=0;
  const q=g('makeEnemy')({t:type,x:1100+dist,y:o.y});q.active=true;G.enemies=[q];S.next=0;
  if(!until(()=>q.state==='tell',400))return 'no attack';
  let hearts=G.p.hearts,lost=0,hold=0,early=0,tell=0;
  for(let t=0;t<(o.n||230);t++){
    if(q.state==='tell')tell++;
    const a=plan(t,q)||[];if(a.includes('z')&&!hold&&G.p.onGround){press();hold=26;}if(hold&&!--hold)release();
    const was=q.state;step(1,a.filter(k=>k!=='z'));
    if(G.p.hearts<hearts){lost+=hearts-G.p.hearts;if(was==='tell')early++;G.p.hearts=hearts;}
    if(q.state==='seek'&&t>60&&!G.eb.length)break;
  }
  release();return {lost,early,tell};
}
const stay=()=>[],hop=d=>()=>G.eb.some(b=>Math.abs(b.x-G.p.x)<d&&(b.x-G.p.x)*b.vx<0)?['z']:[];
if(!part||part===1){
  ok(g('LEVELS').length===13&&g('LEVELS[12]')===lv&&g('STORY').BRIEF.length===13,'Mission 13 is in the game, with its briefing');
  const cases={alarmo13:[120,hop(34)],sandy13:[150,hop(40)],
    minute13:[80,(t,q)=>q.state==='tell'&&q.st>8||q.state==='strike'&&Math.abs(q.x-G.p.x)<125?['left']:[]],
    penny13:[140,(t,q)=>q.state==='strike'&&Math.abs(q.x-G.p.x)<62&&(q.x-G.p.x)*q.dir<0?['z']:[]],
    cuckoo13:[70,(t,q)=>q.state==='tell'&&q.st>6?['left']:[],{y:150}]};
  for(const [t,[d,plan,o]] of Object.entries(cases)){
    const a=duel(t,d,stay,o),b=duel(t,d,plan,o);
    ok(a.lost>=1,t+' hits a hero who stands still '+JSON.stringify(a));
    ok(b.lost===0,t+': the way out works '+JSON.stringify(b));
    ok(a.early===0&&a.tell>=45,t+' warns at least three quarters of a second and hurts nobody meanwhile');
  }
  // three hits while the sand runs send Sandy back to rest
  start(1180);G.enemies=[];G.locks=[];const q=g('makeEnemy')({t:'sandy13',x:1290});q.active=true;q.hp=q.max=50;G.enemies=[q];G.p.x=1100;S.next=0;until(()=>q.state==='tell');
  for(let i=0;i<3;i++)g('damageEnemy')(q,1);step(2);ok(q.state==='rest','three hits stop Sandy');
  // a bell stops robots and shots, then everything goes on
  start(330);const b=G.props.find(o=>o.k==='bell13');G.p.x=b.x-60;G.enemies=[];G.locks=[];
  const w=g('makeEnemy')({t:'penny13',x:b.x+90});w.active=true;w.hp=99;G.enemies=[w];G.eb=[{k:'sand13',x:b.x+120,y:80,vx:-2,vy:0,life:200}];
  g('PROP_TYPES').bell13.hit(b);const x=w.x,ex=G.eb[0].x,st=w.st;step(100);
  ok(L.frozen()&&w.x===x&&G.eb[0]?.x===ex,'a bell stops the robots and their shots');G.p.x=G.eb[0].x;G.p.inv=0;const h=G.p.hearts;G.eb[0].y=G.p.y-14;step(5);ok(G.p.hearts===h,'a stopped shot does not hurt');
  G.p.x=b.x-60;step(100);ok(!L.frozen()&&!G.eb.some(q=>q.still)&&w.st!==st,'then time runs on');ok(b.cd>0,'the bell rests before it rings again');
}
if(!part||part===2){
  // the climb: up with the pilot, a safe landing half way, no way to get stuck
  for(const s of [1,2,3]){const f=boot(s,process.env.RR_HTML||null),r=play(f,{seed:s,hero:s%2,dodge:s%2,from:1560,max:60*150,watch(){if(f.get('G').section>1)f.get('G').state='done';}});ok(r.state==='done'&&!f.errors.length,'the shaft is climbed ('+r.seconds+' s)');}
  at(L.SHAFT);S.keep.base=L.MID;at(L.SHAFT);
  at(L.SHAFT);until(()=>!G.intro,60);ok(L.inShaft(),'the shaft is one locked screen');
  G.p.x=L.SHAFT+240;L.scroll(L.MID);G.p.y=226;G.p.onGround=true;step(3);G.p.y=L.ledges[6].y;step(4);
  ok(S.base===L.MID,'the landing is remembered');G.p.y+=30;G.p.x=L.SHAFT+240;step(240);ok(S.up>=L.MID-0.01,'nobody falls below the landing');
  const saved=JSON.parse(JSON.stringify(lv.saveProgress()));at(L.SHAFT);lv.restoreProgress(saved);ok(S.up===L.MID&&S.keep.base===L.MID,'a saved game comes back on the landing');
  lv.restoreProgress({friends:[0,3,99,-1,'x'],base:7});ok(G.freed.has(3)&&!G.freed.has(99)&&G.freed.size===2,'a broken save is cleaned');lv.restoreProgress(null);
  // pendulums: hold Z to grab, let go to fly across; the third fall puts him across
  at(L.ROW);G.enemies=[];const [a,b]=L.PITS[0];
  G.enemies=[];G.p.x=a-10;until(()=>{G.enemies=[];const u=L.bob(L.SWINGS[0]);return u.x<L.SWINGS[0].x-34;},400);press();step(12,['right']);until(()=>S.grab,60,['right']);ok(!!S.grab,'hold Z near a pendulum: he hangs on');
  until(()=>L.bob(L.SWINGS[0]).x>L.SWINGS[0].x+44,200);release();step(1,['right']);until(()=>G.p.onGround,90,['right']);ok(G.p.x>=b-2&&G.p.hearts===D.hearts(),'let go: he lands across');
  at(L.ROW);for(let i=0;i<3;i++){G.enemies=[];G.p.inv=0;G.p.hearts=3;G.p.x=(a+b)/2;G.p.y=250;until(()=>S.falls[0]===i+1,90);if(i<2)ok(G.p.x<a,'fall '+(i+1)+': back to the edge, one heart');step(40);}
  ok(G.p.x>b,'the third fall throws him across');
  // the hall
  at(L.HALL);step(5);G.enemies=[];G.p.x=L.GATE-20;for(let i=0;i<60;i++){G.enemies=[];step(1,['right']);}ok(G.p.x<=L.GATE-15,'the gate waits for a friend');
  for(const d of L.DOORS){
    at(L.HALL);G.enemies=[];until(()=>!G.intro,60);G.p.x=d.x;G.cam.x=Math.min(L.FLIGHT-480,d.x-200);step(3);G.enemies=[];step(1,['enter']);ok(S.room?.i===d.i,'ENTER opens '+d.name);
    const k=G.locks;step(45);G.p.x=S.room.cx+30;G.p.inv=200;step(1);step(1,['enter']);ok(!S.room&&!G.freed.has(d.id)&&G.locks!==k&&Math.abs(G.p.x-d.x)<4,'the way out is open and frees nobody');
  }
  const f=boot(4,process.env.RR_HTML||null),r=play(f,{seed:4,dodge:1,doors:[0,1,2,3],from:3360,max:60*160,watch(){if(f.get('G').section>3)f.get('G').state='done';}});
  ok(r.state==='done'&&r.freed===4&&!f.errors.length,'all four doors by keyboard ('+r.seconds+' s, '+r.freed+' friends)');
  // the dragon
  at(L.FLIGHT);until(()=>!G.intro,60);until(()=>G.p.ride,200,['right']);ok(G.p.ride?.type==='dragon13','the dragon takes him');
  const h=G.p.hearts;G.p.hearts=1;G.p.inv=0;g('hurtPlayer')();step(260);ok(!G.p.dead&&until(()=>G.p.ride,200,['right']),'a fallen hero comes back on the dragon');void h;
  const t=boot(5,process.env.RR_HTML||null),q=play(t,{seed:5,dodge:1,doors:[],from:4560,max:60*90,watch(){if(t.get('G').section>4&&!t.get('G').p.ride)t.get('G').state='done';}});ok(q.state==='done'&&q.time!==0&&t.get('L13').s.chains===4,'four chains broken, landed on the terrace ('+q.seconds+' s)');
  // the three levels
  for(const id of ['explorer','hero','legend']){const m=boot(6,process.env.RR_HTML||null),dd=m.get('DIFF');dd.active=true;const lvl=dd.byId(id);m.run('DIFF.level='+lvl);
    m.get('devStart')({level:13,x:100});m.get('beginMission')(0,false);dd.active=true;m.step(200,['right','fire']);ok(!m.errors.length&&m.get('G').p.hearts<=dd.hearts(),id+' starts ('+dd.hearts()+' hearts)');}
}
if(!part||part===3){
  const fight=(act,move,x)=>{start(L.CLOCK);until(()=>foe('count13')?.state==='ready',400);const c=foe('count13');
    if(act){c.hp=c.max*(act===1?.62:.3);step(1);until(()=>c.state==='ready',300);}
    const O=[['discs','stroke'],['dive','discs','alarm','stroke'],['rain','discs','dive','double','alarm']][act];c.turn=O.indexOf(move);G.enemies=[c];S.calls=[];S.guest=null;G.eb=[];
    G.p.x=L.CLOCK+x;G.p.y=238;G.p.vy=0;G.p.inv=0;G.p.hearts=3;until(()=>c.state==='tell',200);return c;};
  const trial=(act,move,x,plan)=>{const c=fight(act,move,x);if(c.move!==move)return 'got '+c.move;let lost=0,hold=0,early=0;
    for(let t=0;t<240;t++){const a=plan(t,c)||[];if(a.includes('z')&&!hold&&G.p.onGround){press();hold=26;}if(hold&&!--hold)release();const was=c.state;step(1,a.filter(k=>k!=='z'));
      if(G.p.hearts<3){lost+=3-G.p.hearts;if(was==='tell')early++;G.p.hearts=3;}if(c.state==='rest'&&c.st>60)break;}release();return early?'hurt in the warning':lost;};
  const go=k=>t=>t>15&&t<62?[k]:[];
  const outs={discs:[[60,hop(46)],[150,hop(46)],[250,go('left')]],stroke:[[60,hop(35)],[150,hop(35)],[250,hop(35)]],dive:[[60,go('right')],[150,go('left')],[250,go('left')]],double:[[60,hop(35)],[150,hop(35)],[250,hop(35)]],rain:[[60,t=>t>15&&t<45?['right']:[]],[150,t=>t>15&&t<45?['left']:[]],[250,t=>t>15&&t<45?['left']:[]]]};
  for(const [act,moves] of [[0,['discs','stroke']],[1,['dive','discs','stroke']],[2,['rain','discs','dive','double']]])for(const m of moves){
    const hit=outs[m].map(([x])=>trial(act,m,x,stay)),out=outs[m].map(([x,p])=>trial(act,m,x,p));
    ok(hit.every(v=>v===1),'act '+(act+1)+' '+m+': hits who stands still, one heart '+hit);ok(out.every(v=>v===0),'act '+(act+1)+' '+m+': a way out from left, middle and right '+out);
  }
  const hand=trial(0,'stroke',150,()=>{if(!G.p.onPlat&&G.p.onGround)return ['z'];return [];});ok(hand===0,'on the clock hand no wave reaches him '+hand);
  // no blow skips an act; the four keys; thirteen turns the clock back
  let c=fight(0,'discs',150);g('damageEnemy')(c,400);step(2);ok(c.act===1&&c.hp>c.max*.6,'one big blow does not skip an act');
  c=fight(2,'discs',150);S.clock=2;const hp=c.hp;c.keys=2;until(()=>S.back,60);ok(S.back===1&&c.hp>hp&&c.hp<=c.max/3&&S.clock>4000&&G.state==='play','thirteen: the clock turns back, the game goes on');
  // each friend helps
  for(const i of [0,1,2,3]){c=fight(1,'discs',150);S.calls=[i];const h0=c.hp,items=G.items.length;until(()=>S.guest?.t>50,500);ok([()=>G.items.length>items,()=>L.frozen(),()=>c.hp<h0,()=>G.p.inv>200][i](),L.DOORS[i].friend+' helps');}
  // time stopped: the Count too
  c=fight(1,'dive',150);L.stopTime(120);const st=c.st;step(60);ok(c.st===st,'a bell stops the Count');
  // a GAME OVER: he keeps part of the damage
  S.keep.boss=.9;G.continues=1;const nc=g('makeEnemy')({t:'count13',x:L.HOME});ok(Math.abs(nc.hp/nc.max-.25)<.01,'after a GAME OVER he is not fresh again');G.continues=0;
  // the end
  c=fight(2,'discs',150);c.hp=1;g('damageEnemy')(c,5);ok(c.state==='dying','beaten');until(()=>S.scene,300);ok(!!S.scene,'the closing scene');
  step(40,['fire']);ok(S.scene.k===0,'the fire key does not skip it');
  for(let k=1;k<4;k++){step(60);step(1,['enter']);step(1);ok(S.scene.k===k,'Enter: picture '+(k+1));g('draw')();}
  step(100);g('draw')();step(1,['enter']);step(2);ok(G.state==='win','then MISSION COMPLETE');
  // nothing flashes: the ending and the last act
  const flash=(k,a)=>{let prev=null,hit=[];for(let f=0;f<k;f++){step(1,a);g('draw')();const d=e.canvas.getContext('2d').getImageData(0,0,480,270).data,B=[];
    for(let by=0;by<4;by++)for(let bx=0;bx<8;bx++){let m=0;for(let y=by*60+15;y<by*60+75;y+=4)for(let x=bx*60;x<bx*60+60;x+=4){const i=(y*480+x)*4;m+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];}B.push(m/225/255);}
    if(prev&&B.some((b,i)=>Math.abs(b-prev[i])>=.1))hit.push(f);prev=B;}return Math.max(0,...hit.map(s=>hit.filter(x=>x>=s&&x<s+60).length));};
  start(L.CLOCK);L.startEnding();S.scene.k=3;S.scene.t=30;ok(flash(240)<=6,'the party does not flash');
  c=fight(2,'rain',60);G.p.inv=9999;const fl=flash(300);ok(fl<=6,'the last act does not flash '+fl);
}
ok(!e.errors.length&&!e.warnings.length,'no errors '+[...e.errors,...e.warnings].slice(0,2).join(' | '));
console.log(n-fails+' of '+n+' ok');process.exit(fails?1:0);
