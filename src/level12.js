'use strict';
// Sky Dragon Parade. World positions of the 6 stretches double as the campaign checkpoints.
// Art lives in Parade. L12 holds the rules and changes only the current level.
var L12 = {};
{
const Math=globalThis.Math;
const BEAT=1560, SWING=2120, FAN=3880, DASH=4440, MASK=6480, END=MASK+480;
const sections=['LANTERN MARKET','DRUM BRIDGE','THE LANTERN SWING','THE WIND PALACE','DRAGONBACK DASH','MOON GATE']
  .map((name,i)=>({x:[0,BEAT,SWING,FAN,DASH,MASK][i],name}));
const modes=['street','drum','swing','fan','dash','boss'];
const anchors=[2250,2410,2570,2730,2890,3050,3210,3370,3530,3690,3800,FAN+85,FAN+210,MASK+86,MASK+209];
const clamps=[4760,5680,6035];
const platforms=[2180,2440,2720,2980,3230,3500,3730].map((x,i)=>({x,w:110,y:i%2?175:191}));
const terrain=[[0,218],[BEAT-80,218],[BEAT,222],[SWING-50,222],[SWING,231],[FAN-76,231],[FAN,225],[DASH-56,225]];
// A single moving surface for feet, pickups, bullets and the visible spine. Small ramps at both ends.
const back=[];
for(let x=DASH;x<=MASK;x+=12){
  const pt=[x,205];back.push(pt);terrain.push(pt);
}
terrain.push([END,227]);
const S=L12.s={};
function moveBack(t){
  for(const pt of back){
    const x=pt[0], k=Math.min(1,(x-DASH)/108,(MASK-x)/120);
    const u=x-DASH;
    pt[1]=(x===MASK?227:225)*(1-k)+k*(193+15*Math.sin(u/77+t*.026)+8*Math.sin(u/43-t*.042));
  }
}
function spawn(t,x){return {t:t+'12',x};}
function wave(at,names,dt){
  return {at,waves:names.split(' ').map((t,i)=>({t:t+'12',side:i%4===2?-1:1,d:8+i*dt}))};
}
const spawns=[
  ['hare',391],['wheel',563],['drone',669],['gong',813],
  ['pin',1310],['wheel',1470],
  ['kite',2500],['moth',2670],['bell',2840],['crane',3040],
  ['fanlet',3610],['kite',3780],
  ['rocket',4690],['hopper',4880],['wheel',5030],['comet',5140],
  ['hopper',5810],['coil',5920],['comet',6160],['pin',6350]
].map(([t,x])=>spawn(t,x));
const locks=[
  wave(708,'hare pin wheel drone gong hare wheel',88),
  {at:BEAT,waves:[{t:'boompaw',side:1,d:48}]},
  wave(2930,'moth kite crane drone',155),
  {at:FAN,waves:[{t:'fanfare',side:1,d:48}]},
  wave(5110,'rocket hopper coil kite comet',133),
  {at:MASK,boss:true,waves:[{t:'brassjaw',side:1,d:65}]}
];
const pows=[259,1240,2480,3390,4910,6120].map(x=>({x,kind:'note12'}));
const names=['BASS','DRUM','CHIMES','STRINGS','BLOCKS','HORN'];
const tip=(message,time=227)=>{S.tip=message;S.tt=time;};
const mark=(x,y,s,c='#fff37a')=>G.texts.push({x,y,s,t:90,c});
function heart(x=G.p.x){
  const u=clamp(x,G.cam.x+26,G.cam.x+454);
  dropItem('heart',u,groundAt(u)-51,0);
}
POW_KINDS.note12={
  thanks:'MUSIC!',
  box:o=>({x:o.x-17,y:o.y-35,w:34,h:34}),
  onFree(o){
    const k=G.freed.size;
    mark(o.x,o.y-73,'+ '+names[k-1],'#68ffde');
    sparks(o.x,o.y-17,14,'#5affca');
    const x=clamp(G.p.x+30,G.cam.x+30,G.cam.x+444);
    dropItem(['H','heart','S','heart','H','heart'][o.id],x,groundAt(x)-43,0);
    if(k===6)tip('THE WHOLE BAND IS HERE!');
    for(const [j,n] of [74,78,81].entries())Snd.tone('triangle',mf(n),mf(n),.38,.13,j*.105);
  },
  run(o){o.x=G.cam.x-100;},
  draw:o=>L12.noteDraw(o)
};
function placeNotes(){
  for(const o of G.pows){
    if(o.state!=='tied')continue;
    const high=o.id===2||o.id===3;
    o.y=high?155:groundAt(o.x)-(o.id===0?8:29)+3*Math.sin((G.time+o.x)*.06);
    // Heroes can catch a note with their shoulder on either route.
    const p=G.p;
    if(!G.intro&&!p.dead&&G.state==='play'&&Math.abs(p.x-o.x)<19&&Math.abs(p.y-o.y)<30)freePow(o);
  }
}
function load(cp){
  G.section=sections.reduce((n,a,i)=>cp>=a.x?i:n,0);
  G.banner={s:sections[G.section].name,t:180};
  Object.assign(S,{swing:null,held:0,boost:0,last:null,win:0,tip:'',tt:0,spent:new Set(),
    attackAt:-500,mercy:-1300,mode:modes[G.section],seen:-1,wind:0});
  moveBack(0);G.p.y=groundAt(G.p.x);
  G.pows=G.pows.filter(o=>!G.freed.has(o.id));
  placeNotes();
}
function swing(){
  const p=G.p;
  if(G.intro||p.dead||p.kb||G.winT){
    S.swing=null;S.held=S.boost=0;return;
  }
  S.held=ctl('jump')?S.held+1:0;
  if(!S.held)S.last=null;
  if(S.boost>0){
    p.x+=S.dir*S.boost*.115;S.boost--;
    if(p.onGround||p.x<G.cam.x+12||p.x>G.cam.x+468)S.boost=0;
  }
  if(!S.swing&&S.held>=11&&!p.onGround&&p.y>82){
    const dir=ctl('left')?-1:1;
    const a=anchors.filter(x=>x!==S.last&&x>G.cam.x+12&&x<G.cam.x+468&&
      (x-p.x)*dir>=-52&&(x-p.x)*dir<=88).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0];
    if(a!==undefined){
      S.swing={a,x:p.x,y:p.y,dir,t:0};S.boost=0;
      Snd.tone('triangle',500,960,.25,.19);
    }
  }
  const q=S.swing;
  if(!q)return;
  // Ease onto the rope, follow its arc, then carry forward momentum into a regular jump.
  // Holding the rope in the peacock's gust anchors you until the wind dies away.
  if(!S.held||(q.t>=44&&!S.wind)){
    S.swing=null;S.last=q.a;S.boost=18;S.dir=q.dir;p.vy=-2.6;
    Snd.tone('sine',840,410,.18,.1);return;
  }
  const u=Math.min(1,++q.t/44), angle=-.78+1.83*(.5-.5*Math.cos(Math.PI*u));
  const k=Math.min(1,q.t/14);
  const x=M8.lerp(q.x,q.a+q.dir*89*Math.sin(angle),k);
  // updatePlayer still owns aiming, jumping, firing and collisions.
  const limit=G.locks.some(l=>l.active&&!l.done&&[FAN,MASK].includes(l.at))?G.cam.x+254:G.cam.x+472;
  p.x=Math.min(x,limit)-1.7*(Number(ctl('right'))-Number(ctl('left')));
  p.y=M8.lerp(q.y,101+85*Math.cos(angle),k);
  p.onGround=false;p.onPlat=null;p.vy=-.26;p.dropT=2;
}
function before(){
  moveBack(G.time);
  if(G.p.x>=DASH-40&&G.p.x<MASK+30){
    for(const it of G.items)if(it.onGround)it.y=groundAt(it.x);
  }
  swing();
}
const advice=['FREE THE NOTES!  TOUCH OR SHOOT THEM','JUMP WHEN BOOMPAW BEATS THE DRUM',
  'HOLD Z TO SWING. LET GO TO FLY!','HOLD Z NEAR A LANTERN TO HANG ON!',
  'JUMP THE SNAPPING CLAMPS!','BREAK THE LOCKS TO FREE THE DRAGON!'];
function tick(){
  const p=G.p;
  if(S.seen!==G.section){S.seen=G.section;tip(advice[G.section],290);}
  if(S.tt>0)S.tt--;
  placeNotes();
  for(const lock of G.locks){
    if(!lock.active)continue;
    if(!lock.done){
      G.checkpoint=lock.at;
      if(lock.t===0&&[BEAT,FAN,MASK].includes(lock.at)){
        if(!lock.boss){G.warnT=146;Snd.noise(.8,.17,300);}
        G.banner=null;
        for(const e of G.enemies)if(e.active&&e.x<G.cam.x+W+30&&!e.lock)e.dead=true;
        G.eb=[];S.swing=null;S.boost=0;
      }
    }else if(!lock.boss&&G.checkpoint===lock.at){
      G.checkpoint=lock.at+1;
      if(lock.at===BEAT||lock.at===FAN)heart();
    }
  }
  if(!p.dead&&G.section===4&&!G.winT){
    for(const x of clamps){
      const dx=x-p.x;
      if(!S.spent.has(x)&&Math.abs(dx)<16){
        if(p.y>groundAt(x)-20)hurtPlayer();
        S.spent.add(x);sparks(x,groundAt(x)-17,7);Snd.clank();
      }
    }
  }
  if(G.winT){
    S.win++;G.banner=null;
    // Leave room for the rescued dragon even if the player is still holding Right.
    S.swing=null;G.eb=[];G.pb=[];G.grenades=[];
    const home=G.cam.x+63;
    p.x+=clamp(home-p.x,-4,4);
    p.facing=1;p.aim='fwd';p.knife=p.muzzle=0;p.fireCd=12;
    if(Math.abs(p.x-home)<1)p.vx=0;
  }
  S.mode=G.winT?'free':modes[G.section];
  L12.musicStep(G.freed.size,S.mode);
}
const level={
  mission:'MISSION 12',title:'SKY DRAGON PARADE',heroStart:92,end:END,
  briefFrom:'WICK CALLING',briefNote:'A LOST SONG',
  briefGuide:['PARADE GUIDE','HOLD Z BY A BLUE LANTERN','LET GO TO FLY!'],
  pauseHint:'HOLD Z TO SWING. FIND 6 NOTES. FREE THE DRAGON!',
  freedLabel:'NOTES RESCUED',startSay:'Mission twelve. Bring back the music!',
  startText:'MISSION 12 START!',music:'parade12',bossMusic:'parade12',clearMusic:'victory',
  terrain,sections,spawns,plats:platforms,pows,props:[],locks,load,beforePlayerUpdate:before,update:tick,
  saveProgress:()=>[...G.freed],
  restoreProgress(ids){
    if(Array.isArray(ids))for(const id of ids)if(Number.isInteger(id)&&id>=0&&id<pows.length)G.freed.add(id);
    G.pows=G.pows.filter(o=>!G.freed.has(o.id));
  }
};
Object.assign(L12,{level,BEAT,SWING,FAN,DASH,MASK,END,anchors,clamps,tip,heart,mark});
LEVELS.push(level);
}
