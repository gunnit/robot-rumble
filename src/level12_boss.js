'use strict';
{
// Three arena encounters. A tell fixes its target before the attack begins.
// Resting lowers the lock into reach of ordinary shots. The rope offers an earlier opening.
const Math=globalThis.Math;
const {s:S,beat,fire,ping,heart,mark,tip,warn,ring,sprite}=L12;
const go=(e,state)=>{e.state=state;e.st=0;};
const order={
  boompaw:[['beat','drop'],['drop','beat'],['double','beat','drop']],
  fanfare:[['gust','feather'],['rain','gust'],['feather','gust','rain']],
  brassjaw:[['bite','beat'],['gust','rain'],['wheel','double','bite','rain']]
};
const messages={
  beat:'JUMP THE WAVE!',double:'TWO WAVES! JUMP TWICE!',
  drop:'MOVE OFF THE RING!',rain:'STEP BETWEEN THE RINGS!',
  gust:'HOLD Z TO HANG ON OR RUN RIGHT!',feather:'DUCK UNDER THE FEATHERS!',
  wheel:'JUMP THE LOW RING. DUCK UNDER THE HIGH ONE!',bite:'JUMP OVER THE SNAP!'
};
const times={wheel:174,beat:50,double:98,drop:46,rain:61,gust:98,feather:66,bite:66};
function prepare(e){
  const list=order[e.type][e.act];
  e.move=list[e.turn++%list.length];
  const cam=G.cam.x;
  e.targets=[clamp(G.p.x,cam+26,cam+281)];
  if(e.move==='rain'){
    const x=e.targets[0];e.targets.push(x+(x-cam<152?111:-111));
  }
  e.delay=e.move==='double'||e.move==='wheel'?68:65-e.act*4;
  S.wind=e.move==='gust'?1:0;
  go(e,'tell');ping();tip(messages[e.move]);
  if(e.act===0&&e.turn===1&&S.cats.has(e.district)){
    e.guarded=true;S.catGuard=true;tip('LUCKY CAT BLOCKS THE FIRST ATTACK!');
  }
}
function step(e,id){
  const cam=G.cam.x,p=G.p,mask=id==='brassjaw',floor=groundAt(cam+330);
  e.st++;
  if(e.state==='dying'){
    if(e.st%9===1)sparks(e.x+rand(-45,34),floor-rand(30,108),8,'#ffb644');
    if(e.st%25===1)Snd.tone('triangle',480,200,.22,.11);
    if(e.st>=86){
      if(mask)bossDefeated(e);
      else {e.dead=true;mark(cam+218,121,id==='boompaw'?'BOOMPAW JOINS THE BAND!':'FANFARE JOINS THE BAND!');}
    }
    return;
  }
  // An arena entrant backs the hero out of its space before the first warning.
  if(p.x>cam+254&&!p.dead)p.x=Math.max(cam+254,p.x-6);
  if(e.state==='intro'){
    e.x=Math.max(cam+e.home,e.x-2.8);
    if(e.st>=120){e.inv=false;go(e,'ready');}
    return;
  }
  const act=e.hp<=e.max/3?2:e.hp<=2*e.max/3?1:0;
  if(act>e.act){
    e.act=act;e.turn=0;
    S.wind=0;S.catGuard=e.guarded=false;heart();ping();go(e,'ready');
    if(mask){
      mark(cam+210,100,act===1?'LOCK 1 OFF!  WIND STORM!':'LAST LOCK!  ONE MORE!');
      tip('GRAB THE BLUE LANTERN FOR A HIGH SHOT!');
      G.eb=[];
    }
  }
  if(e.state==='ready'){
    if(e.st>=38&&!p.dead)prepare(e);
  }else if(e.state==='tell'){
    if(e.st===e.delay-28||e.st===e.delay-12)ping();
    if(e.st>=e.delay){
      if(e.guarded){
        e.guarded=S.catGuard=false;S.wind=0;Snd.freed();sparks(e.x-60,floor-63,18,'#ffb945');
        go(e,'rest');tip('CAT SHIELD! FIRE NOW!');return;
      }
      go(e,'attack');
      if(['rain','drop'].includes(e.move)){
        for(const x of e.targets)G.eb.push({k:'drop12',x,y:42,vx:0,vy:4.7,life:50});
      }
      if(e.move==='beat'||e.move==='double')beat(e.x-57,-3.15);
      if(e.move==='gust'){S.wind=1;Snd.noise(.92,.10,1700);}
      if(e.move==='bite')Snd.tone('sawtooth',190,60,.44,.08);
    }
  }else if(e.state==='attack'){
    const t=e.st;
    if(e.move==='wheel'&&(t===1||t===72)){
      G.eb.push({k:'hoop12',x:e.x-70,y:floor-(t===1?10:34),vx:-3.35,vy:0,life:110});
      if(t===72)tip('DUCK UNDER THE HIGH RING!');
    }
    if(e.move==='double'&&t===51)beat(e.x-57,-3.26);
    if(e.move==='feather'&&(t===1||t===23||t===45))fire(e.x-80,floor-31,cam,floor-31,3);
    if(e.move==='gust'&&!S.swing&&!p.dead){
      p.x=Math.max(cam+10,p.x-1.17);
      // Running into the wind is always safe. No second threat inside a gust.
    }
    if(e.move==='bite'){
      const u=Math.sin(Math.PI*t/times.bite);
      e.x=cam+e.home-177*u;
      if(t>=25&&t<=41&&p.x>e.x-103&&p.y>floor-20&&!S.swing)hurtPlayer();
    }
    if(t>=times[e.move]){
      S.wind=0;e.x=cam+e.home;go(e,'rest');
      if(mask)tip('THE LOCK IS DOWN!  FIRE!',155);
      if(DIFF.low(p)&&!p.dead&&G.time-S.mercy>DIFF.gap(660)){heart();S.mercy=G.time;}
    }
  }else if(e.state==='rest'&&e.st>=(mask?132:70))go(e,'ready');
  if(mask){
    const target=e.state==='rest'?floor-38:e.state==='attack'&&e.move==='bite'?floor-46:137+5*Math.sin(e.t*.052);
    e.y+=clamp(target-e.y,-4,4);
  }
}
EB_TYPES.hoop12={
  r:8,
  draw(b){
    const x=Math.round(b.x),y=Math.round(b.y);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9-G.time*.085;
      RO(x+Math.round(9*Math.cos(a))-1,y+Math.round(9*Math.sin(a))-1,3,3,i%3?'#fa5337':'#fff377');
    }
    M8.glow(x,y,16,'#ff613a',.43);
  }
};
EB_TYPES.drop12={
  r:8,shootable:true,
  draw(b){
    const x=Math.round(b.x),y=Math.round(b.y);
    RO(x-6,y-8,13,16,'#eb2745');R(x-4,y-8,3,14,'#ffdc56');
    R(x-4,y+2,9,2,'#ffdc56');ring(x);
  },
  onGround(b){dust(b.x,groundAt(b.x),7);Snd.noise(.16,.12,500);}
};
function gust(x,y){
  for(let i=0;i<5;i++){
    const u=Math.floor(x-80-(G.t*3+i*56)%260),v=Math.floor(y-40-i*23+4*Math.sin((G.t+i*10)/11));
    R(u,v,54,2,'#b3fffa');R(u+19,v+5,28,1,'#58d8ff');
    for(let j=0;j<6;j++){R(u+j,v-j,3,2,'#fffbcb');R(u+j,v+j,3,2,'#fffbcb');}
  }
}
function draw(e,id){
  const mask=id==='brassjaw',lion=id==='boompaw',tell=e.state==='tell',strike=e.state==='attack';
  const hit=lion&&strike&&(e.st<14||e.move==='double'&&Math.abs(e.st-54)<7);
  const x=Math.round(e.x),y=Math.round(e.y);
  const pic=sprite(id+(hit?'Down':''),()=>mask?Parade.head():lion?Parade.boompaw(hit):Parade.fanfare());
  const flap=(!lion&&!mask&&e.move==='gust'&&(tell||strike));
  const fade=e.dying?Math.max(0,1-e.st/86):1;
  ctx.save();
  ctx.translate(x,y);
  if(e.dying){ctx.globalAlpha=fade;ctx.translate(0,-e.st*.6);ctx.rotate(e.st*.009);}
  if(mask)ctx.rotate(.032*Math.sin(e.t/13));
  else ctx.scale(flap?1:lion?1:.76+.075*Math.sin(e.t/11),1+.018*Math.sin(e.t/9)-(hit ? .08 : 0));
  paintGlint(e,()=>M8.px.blit(pic,0,0));
  ctx.restore();
  if(e.dying)return;
  if(mask){
    const open=e.state==='rest'||S.swing;
    M8.glow(x+15,y+19,open?35:18,'#32faee',open ? .46 : .2);
    for(let i=0;i<3;i++){
      const u=G.cam.x+357+15*i;
      RO(u,39,11,11,i<e.act?'#16203e':'#ffb432');
      if(i>=e.act){R(u+4,41,4,4,'#532239');R(u+5,44,2,4,'#532239');}
    }
    if(e.state==='rest')text('X2',x+14,y-8,'#67ffed',1,'center');
  }
  if(tell){
    warn(x-(mask?114:lion?79:105),mask?y-24:y-109);
    if(e.move==='rain'||e.move==='drop')for(const u of e.targets)ring(u);
    if(e.move==='bite'||e.move==='feather'||e.move==='wheel'){
      const yy=groundAt(e.x)-(e.move==='feather'?31:10);
      for(let u=G.cam.x+14;u<x-76;u+=10)RO(u,yy,7,3,'#ff4834');
    }
  }
  if((tell||strike)&&e.move==='gust')gust(x,groundAt(x));
}
for(const [id,hp,home] of [['boompaw',74,351],['fanfare',76,353],['brassjaw',96,355]]){
  const mask=id==='brassjaw';
  ENEMY_TYPES[id]={
    hp,boss:true,bossName:id.toUpperCase(),armored:true,contact:'none',edge:70,
    make(e){
      const district=mask?2:id==='boompaw'?0:1;
      Object.assign(e,{home,y:mask?137:groundAt(e.x),act:0,turn:0,inv:true,district,
        duet:L12.complete(L12.districts[district])});
      go(e,'intro');
    },
    box:e=>mask?{x:e.x-34,y:e.y-22,w:76,h:65}:{x:e.x-41,y:e.y-103,w:82,h:103},
    shield(e,d){
      // A hard stop at each lock ensures the player sees each new pattern even with power-ups.
      const band=e.max/3;
      const limit=e.act===0?2*band:e.act===1?band:0;
      if(e.turn===0)return 0;
      if(mask&&e.state!=='rest'&&!S.swing)return 0;
      if(mask&&e.state==='attack'&&e.move==='bite')return 0;
      const finish=mask||e.state==='attack'||e.state==='rest'||e.turn>1;
      return Math.min(e.hp-limit-(finish?0:1),d*(e.duet?1.4:1)*(mask&&(S.swing||e.state==='rest')?2:1));
    },
    update:e=>step(e,id),draw:e=>draw(e,id),
    onKill(e,x,y){
      S.wind=0;S.catGuard=false;G.eb=[];go(e,'dying');e.inv=true;
      addScore(mask?5500:2400,x,y);sparks(x,y,20,'#ffc347');Snd.freed();
      if(mask)tip('THE MASK IS OFF!',130);
      return 'dying';
    }
  };
}
}
