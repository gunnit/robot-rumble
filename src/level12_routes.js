'use strict';
{
// Six side routes use the engine's full-screen scene hooks. The street is frozen while
// inside. Enter leaves without a penalty, taking a note commits the corresponding stamp.
const {level:lv,s:S,doors}=L12;
const {abs,min,max,round,sin,cos,floor}=Math;
const axes=['left','up','right','down'];
const note=n=>Snd.tone('triangle',mf(n),mf(n),.37,.19);
const delta=(a,b)=>Number(ctl(b))-Number(ctl(a));
const cross=(x,y,target,r)=>Math.hypot(x-target.x,y-target.y)<r;
function collect(r){
  r.n++;r.spark=24;note(69+2*r.n);
  if(r.n>=r.goal){r.won=1;Snd.freed();}
}
function miss(r){
  r.ouch=45;
  Snd.tone('triangle',361,120,.27,.15);
}
function makeRoom(id){
  const r={id,t:0,n:0,goal:[4,3,2,5,1,3][id],won:0,spark:0,ouch:0,
    x:62,y:139,vx:0,vy:0,face:1,items:[]};
  if(id===0||id===3){
    r.next=0;
    for(let i=0;i<5;i++)send(r);
  }else if(id===1||id===5){
    r.x=65;r.y=226;r.land=0;
    // The highest ledge leads back over the first. Fall to the ground to try again.
    r.steps=(id===1?
      [[240,226,480],[149,181,96],[268,135,86],[381,90,90],[224,81,92],[98,90,88]]:
      [[240,226,480],[145,181,91],[258,141,79],[362,98,80],[261,79,73],[139,83,84]])
      .map(([x,y,w],i)=>({x,y,w,i,sx:x,sy:y,prize:i===1||i===3||i===5}));
  }else if(id===2){
    const start=(floor(G.time/60)+G.hero)%4;
    r.seq=[0,2,1,3,0].map(n=>(n+start)%4);r.at=0;r.show=1;r.len=3;r.lit=-1;
  }else{
    // Sunlight travels from the west. A mirror reflects the ray through ninety degrees.
    const setup=G.hero?[0,0,1,1,1,0]:[0,1,0,1,0,0];
    r.mirrors=[[126,179],[126,81],[240,81],[240,179],[354,179],[354,81]]
      .map(([x,y],i)=>({x,y,slash:!!setup[i]}));
    r.at=0;ray(r);
  }
  return r;
}
// Swim as Wick in the current, then fly a paper bird above the city. Crossing a puffer
// or a thunderhead costs time, never a life. A missed pickup comes around again.
function send(r){
  const i=r.next++,storm=i%3===1;
  const h=[155,108,66,182,156,111,62,107,196,129,67,174];
  r.items.push({x:r.items.length?r.items.at(-1).x+(r.id===0?142:132):345,
    y:h[i%h.length],i,storm});
}
function flight(r){
  const kite=r.id===3;
  const dy=delta('up','down'),dx=delta('left','right');
  if(kite){
    r.vy=clamp(r.vy+(dy<0||ctl('jump')?-.26:dy>0?.34:.105),-2.85,3.1);
  }else r.vy+=(dy*2.35-r.vy)*.26;
  r.y=clamp(r.y+r.vy,54,213);
  r.x=clamp(r.x+dx*2,36,283);
  for(const a of r.items){
    a.x-=kite?1.98:1.55;
    const y=a.y+sin(r.t*.044+a.i)*8;
    if(!a.gone&&!r.ouch&&cross(a.x,y,r,a.storm?22:24)){
      a.gone=true;
      if(a.storm){miss(r);r.x=max(36,r.x-48);}
      else collect(r);
    }
  }
  if(r.items[0].x< -38){r.items.shift();send(r);}
}
function climb(r){
  const gear=r.id===5;
  for(const a of r.steps){
    if(gear&&a.i){
      const x=a.x,y=a.y;
      a.x=a.sx+sin(r.t*.034+a.i*2)*13;a.y=a.sy+sin(r.t*.026+a.i)*6;
      if(r.land===a.i){r.x+=a.x-x;r.y+=a.y-y;}
    }
  }
  const dx=delta('left','right');
  if(dx)r.face=dx;
  r.vx=2.35*dx;
  if(r.land!=null&&ctlTap('jump')){
    const bounce=!gear&&r.land===3;
    r.vy=bounce?-7.15:-5.85;r.land=null;Snd.jump();
  }
  const py=r.y;
  r.vy=min(6,r.vy+.26);r.y+=r.vy;r.x=clamp(r.x+r.vx,10,470);r.land=null;
  for(const a of r.steps){
    if(r.vy>=0&&py<=a.y+.5&&r.y>=a.y&&abs(a.x-r.x)<a.w/2+3){
      r.vy=0;r.y=a.y;r.land=a.i;
      if(a.prize&&abs(a.x-r.x)<22){a.prize=false;collect(r);}
      break;
    }
  }
  // The passing cuckoo and the steam jet both visibly warm up. Missing a jump
  // or being swept down leaves already rescued chicks and buns safe.
  const cycle=r.t%240;
  r.hazard=gear?{x:530-(cycle-45)*3.25,y:122}:{x:269,y:145};
  if(!r.ouch&&cycle>=45&&cycle<(gear?220:103)&&cross(r.x,r.y-12,r.hazard,gear?22:27)){
    miss(r);r.vy=1;r.land=null;r.y=max(r.y,168);r.x=clamp(r.x-64,10,470);
  }
}
function echo(r){
  const freq=[69,74,78,81];
  r.lit=-1;
  if(r.show){
    const t=r.show++-24;
    if(t<0)return;
    const i=floor(t/40);
    if(i===r.len){r.show=0;r.at=0;return;}
    if(t%40===0)note(freq[r.seq[i]]);
    if(t%40<27)r.lit=r.seq[i];
    return;
  }
  if(ctlTap('fire')){r.show=1;r.at=0;return;}
  if(r.ouch)return;
  const dir=axes.findIndex(a=>ctlTap(a));
  if(dir<0)return;
  r.lit=dir;
  if(dir!==r.seq[r.at]){r.at=0;miss(r);r.show=1;return;}
  note(freq[dir]);
  if(++r.at===r.len){
    collect(r);r.at=0;r.len=5;r.show=1;
  }
}
function ray(r){
  let x=40,y=179,dx=1,dy=0;
  r.beam=[[x,y]];
  for(let i=0;i<16;i++){
    const near=(a,b)=>(a.x-b.x)*dx+(a.y-b.y)*dy;
    const m=r.mirrors.filter(a=>(a.x-x)*dx+(a.y-y)*dy>0&&(a.x-x)*dy===(a.y-y)*dx).sort(near)[0];
    if(!m){
      r.beam.push([dx?dx>0?437:40:x,dy?dy>0?215:45:y]);
      if(dx===1&&y===81)collect(r);
      break;
    }
    x=m.x;y=m.y;r.beam.push([x,y]);
    [dx,dy]=m.slash?[-dy,-dx]:[dy,dx];
  }
}
function forge(r){
  const d=axes.findIndex(a=>ctlTap(a));
  if(d>=0){
    const a=r.mirrors[r.at];
    const x=a.x+[-114,0,114,0][d],y=a.y+[0,-98,0,98][d];
    const i=r.mirrors.findIndex(m=>m.x===x&&m.y===y);
    if(i>=0){r.at=i;Snd.select();}
  }
  if(ctlTap('fire')){const a=r.mirrors[r.at];a.slash=!a.slash;note(76);ray(r);}
}
function updateScene(){
  const r=S.room;
  if(!r)return false;
  r.t++;if(r.ouch)r.ouch--;if(r.spark)r.spark--;
  if(r.won){
    if(++r.won>84||pressed.Enter)L12.leaveRoom(true);
  }else if(pressed.Enter)L12.leaveRoom(false);
  else [flight,climb,echo,flight,forge,climb][r.id](r);
  if(r.id!==2)L12.musicStep(G.freed,S.mode);
  return true;
}
function drawScene(){
  const r=S.room;
  if(!r)return false;
  L12.paintRoom(r);
  R(0,0,W,30,'#110e28');R(0,29,W,1,'#fab84d');
  text(doors[r.id].name,11,8,'#ffe493',2);
  text('ENTER TO RETURN',467,11,'#aae5ef',1,'right');
  for(let i=0;i<r.goal;i++)drawStar(239+(i-(r.goal-1)/2)*20,15,7,i<r.n?'#ffcd42':'#51527c');
  R(0,237,W,33,'#110e28');R(0,238,W,1,'#55dacf');
  const help=[
    'ARROWS TO SWIM. FIND 4 PEARLS. AVOID THE PUFFERS!',
    'ARROWS AND Z. PICK UP 3 BUNS. WATCH THE STEAM!',
    r.show?'WATCH THE DRUMS AND LISTEN!':'REPEAT WITH ARROWS. X TO HEAR IT AGAIN.',
    'HOLD Z TO RISE. LET GO TO DIVE. CATCH 5 LETTERS!',
    'ARROWS PICK A MIRROR. X TURNS IT. LIGHT THE STAR!',
    'ARROWS AND Z. SAVE 3 CHICKS. DODGE THE CUCKOO!'
  ];
  text(r.won?'NOTE RESCUED!':r.ouch?(r.id===2?'TRY THE TUNE AGAIN!':'WATCH OUT!'):help[r.id],240,r.won?247:250,r.ouch?'#ff977f':'#fff4c4',r.won?2:1,'center');
  if(r.won){
    const y=round(120+4*sin(r.t*.08));
    M8.glow(240,y,83,'#ffb32a',.6);
    L12.drawCoin(240,y,2);
  }
  return true;
}
L12.makeRoom=makeRoom;
Object.assign(lv,{updateScene,drawScene});
}
