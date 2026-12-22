'use strict';
{
// Movement and firing patterns share the wind-up, marked target and recovery states.
// An attack may only begin on screen. Touching a robot while it winds up never hurts.
const Math=globalThis.Math;
const {picture,ink,sun,red,cream,mint,steel,gold,jade,pearl,ruby,gear,jewel,drum}=Parade;
const {s:S,mark,heart}=L12;
const sprites={};
L12.sprite=(id,build)=>sprites[id]||(sprites[id]=M8.px.mk(build()));
const robot=id=>['hare','drone','wheel','kite','rocket'].includes(id)?Parade.bot(id):
  picture(78,66,39,33,p=>{
    const {orb,oval,box,dot,line,poly,curve,arc}=p;
    if(id==='gong'){
      for(const x of [-10,10])gear(p,x,13,5);
      drum(p,0,-1,18);oval(-6,-4,10,5,ink);box(-14,-5,12,3,red);
      line(11,10,22,-11,sun,3);orb(22,-12,6,6,ruby);
    }else if(id==='pin'){
      line(0,0,0,17,ink,4);orb(0,14,13,4,steel);
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2,u=Math.cos(a),v=Math.sin(a);
        const pt=(d,w)=>[u*d+v*w,v*d-u*w];
        poly(j%2?mint:sun,[0,0],pt(18,9),pt(19,-4),pt(9,-9));line(0,0,...pt(17,8),red);
      }
      jewel(p,0,0,6,red);
    }else if(id==='moth'){
      for(const s of [-1,1]){
        orb(14*s,-8,12,13,ruby);orb(12*s,8,9,10,gold);jewel(p,15*s,-9,6,mint);
        line(s*2,-9,s*7,-22,ink,2);oval(s*7,-22,2,2,sun);
      }
      orb(0,0,7,13,steel);box(-6,-5,11,6,ink);box(-5,-4,8,2,sun);
    }else if(id==='bell'){
      line(0,-12,0,-23,red,4);orb(0,-21,18,2,steel);orb(0,11,6,8,ruby);
      orb(0,0,12,17,gold);poly(sun,[-10,-6],[10,-6],[17,12],[-17,12]);
      box(-18,10,36,3,0xdc6129);box(-11,-6,19,10,ink);box(-9,-4,4,4,red);box(0,-4,4,4,red);
    }else if(id==='crane'){
      for(const x of [-3,6]){line(x,-5,x+4,16,sun,3);line(x-3,16,x+6,16,ink,3);}
      orb(4,-4,15,10,pearl);poly(steel[1],[1,-10],[25,-18],[11,1]);
      arc(cream,5,4,[-6,0],[-13,-10],[-5,-18],[-13,-21]);
      orb(-12,-19,8,7,ruby);poly(sun,[-16,-19],[-31,-14],[-16,-14]);box(-18,-21,9,4,ink);dot(-16,-20,red);
      gear(p,6,-3,6);
    }else if(id==='fanlet'){
      for(let i=-3;i<=3;i++){
        const u=Math.sin(i*.47),v=-Math.cos(i*.47);
        line(1,9,22*u,9+25*v,ink,11);line(1,9,22*u,9+25*v,i%2?mint:jade[2],8);
        oval(22*u,9+25*v,3,3,sun);
      }
      orb(0,9,13,9,steel);jewel(p,-5,8,5,red);
    }else if(id==='hopper'){
      for(const s of [-1,1]){
        line(4*s,0,17*s,-3,mint,6);line(17*s,-3,12*s,15,jade[1],6);line(12*s,15,22*s,15,sun,4);
        orb(9*s,-9,8,9,jade);jewel(p,9*s,-9,4,sun);
      }
      orb(0,4,14,10,jade);box(-12,4,20,3,ink);
    }else if(id==='comet'){
      for(let j=-1;j<2;j++)arc(j?red:sun,5,.25,[5,j*5],[15,j*17],[25,j*3],[35,j*9]);
      orb(0,0,16,14,ruby);orb(-4,0,12,10,steel);jewel(p,-8,0,6,sun);
    }else if(id==='coil'){
      for(let i=0;i<4;i++)orb(10-i*5,12-i*7,12,6,i%2?gold:jade);
      orb(-7,-10,14,9,jade);oval(-13,-11,8,5,ink);box(-19,-12,10,3,sun);
      poly(red,[-18,-6],[-29,-3],[-24,-6],[-30,-8]);
      gear(p,12,10,6);
    }
  });
const kinds={
  // hp, height above ground for flyers, horizontal reach, half width, half height, warning
  hare:  [4,0,98,15,18,47],    wheel: [4,0,178,17,18,49],
  drone: [4,83,164,15,18,54],  gong:  [7,0,164,18,18,54],
  pin:   [5,0,164,18,18,48],   kite:  [3,76,151,22,13,51],
  moth:  [3,92,155,21,17,55],  bell:  [5,76,124,16,17,48],
  crane: [5,0,126,17,19,49],   fanlet:[5,0,140,20,18,55],
  rocket:[3,64,181,20,11,46],  hopper:[5,0,103,17,17,51],
  comet: [3,86,188,16,14,48],  coil:  [6,0,148,16,18,48]
};
L12.kinds=kinds;
function warn(x,y){
  x=Math.round(x);y=Math.round(y);
  RO(x-6,y-9,13,18,'#fff2a1');R(x-5,y-8,11,16,'#a61134');
  R(x-1,y-6,3,8,'#fffad1');R(x-1,y+4,3,2,'#fffad1');
}
L12.warn=warn;
function ring(x,r=21){
  const y=groundAt(x);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,u=Math.round(x+r*Math.cos(a)),v=Math.round(y-2+6*Math.sin(a));
    R(u-1,v-1,4,4,'#340b32');R(u,v,2,2,i%2?'#ff3e53':'#ffed68');
  }
}
L12.ring=ring;
const go=(e,state)=>{e.state=state;e.st=0;};
function ping(){Snd.tone('triangle',660,895,.14,.12);}
L12.ping=ping;
function fire(x,y,tx,ty,speed){
  const d=Math.hypot(tx-x,ty-y)||1;
  G.eb.push({k:'spark12',x,y,vx:speed*(tx-x)/d,vy:speed*(ty-y)/d,life:236});
  Snd.tone('triangle',450,118,.2,.11);
}
L12.fire=fire;
EB_TYPES.spark12={r:4,shootable:true,draw(b){
  const x=Math.round(b.x),y=Math.round(b.y);
  RO(x-4,y-4,9,9,'#fe335b');R(x-2,y-2,5,5,'#ffb537');R(x-1,y-1,3,3,'#ffffce');
}};
EB_TYPES.beat12={r:8,update(b){b.y=groundAt(b.x+b.vx)-8;},draw(b){
  const x=Math.round(b.x),y=Math.round(b.y)+8,s=Math.sign(b.vx);
  for(let i=0;i<3;i++)for(let j=0;j<16;j++){
    const u=x-s*(i*5+Math.round(Math.sin(j*.19)*4));
    R(u-2,y-j-2,5,3,'#4e1034');R(u-1,y-j-1,3,2,i?'#ff6837':'#fff79d');
  }
}};
L12.beat=(x,vx)=>{G.eb.push({k:'beat12',x,y:groundAt(x)-8,vx,vy:0,life:195});Snd.tone('sine',180,55,.34,.36);};
function begin(e){
  const p=G.p;
  e.sx=e.x;e.sy=e.y;e.left=G.cam.x+22;e.tx=clamp(p.x,G.cam.x+10,G.cam.x+470);e.ty=p.y-16;
  e.dir=e.facing=p.x<e.x?-1:1;
  e.attacks=(e.attacks||0)+1;
  go(e,'tell');ping();
  S.attackAt=G.time+75;
}
const flyBy=['kite','rocket','comet'], leap=['hare','hopper','bell'];
function pathAt(e,id,t){
  const u=id==='rocket'?Math.min(1,t*3):Math.sin(t*Math.PI);
  return [clamp(e.sx+e.dir*t*244,e.left,e.left+436),M8.lerp(e.sy,e.ty,u)];
}
function tick(e,id,c){
  const [hp,alt,reach,w,h,delay]=c;
  const p=G.p,dx=p.x-e.x,dist=Math.abs(dx),cx=G.cam.x;
  if(G.intro)return;
  e.st++;
  // Repeatedly outflanked robots retreat after two attempts, leaving the route clear.
  if(e.state==='rest'&&e.st>45&&e.attacks>=2){
    go(e,'leave');e.dir=e.x<G.cam.x+240?-1:1;
    sparks(e.x,e.y,8,'#72fdda');
  }
  if(e.state==='leave'){
    e.x+=e.dir*3.1;e.y-=1.1;
    if(e.x<cx-32||e.x>cx+512||e.st>90)e.dead=true;
    return;
  }
  if(e.state==='seek'){
    const target=clamp(p.x,cx+52,cx+428);
    e.facing=dx<0?-1:1;
    const inView=e.x>cx+36&&e.x<cx+444;
    if(!inView||dist>reach){
      const speed=alt?1.32:1.04;
      e.x+=clamp(target-e.x,-speed,speed);
    }
    if(alt)e.y=groundAt(e.x)-alt+12*Math.sin(e.t*.052);
    if(inView&&dist<=reach+3&&e.st>12&&!p.dead&&G.time>S.attackAt)begin(e);
  }else if(e.state==='tell'){
    if(e.st===delay-13)ping();
    if(e.st>=delay){
      go(e,'strike');
      if(id==='gong')L12.beat(e.x,e.dir*2.9);
      if(id==='drone'||id==='pin'||id==='moth'||id==='coil'){
        fire(e.x,e.y,e.tx,e.ty,id==='coil'?2.9:2.1);
        if(id==='moth')fire(e.x,e.y,e.tx,e.ty-58,1.9);
      }
      if(id==='fanlet'){
        fire(e.x,e.y,e.tx,e.y,2);
        fire(e.x,e.y,e.tx,e.y-66,1.95);
      }
    }
  }else if(e.state==='strike'){
    let duration=25;
    if(leap.includes(id)){
      duration=id==='bell'?31:45;
      const t=e.st/duration;
      e.x=M8.lerp(e.sx,e.tx,t);
      e.y=M8.lerp(e.sy,groundAt(e.tx)-h,t)-4*t*(1-t)*(id==='hopper'?81:id==='bell'?12:44);
      if(e.st===duration){
        dust(e.x,e.y+h,7);
        if(id==='bell'){L12.beat(e.x,-2.3);L12.beat(e.x,2.3);}
      }
    }else if(flyBy.includes(id)){
      duration=id==='rocket'?59:68;
      const t=e.st/duration;
      [e.x,e.y]=pathAt(e,id,t);
    }else if(id==='wheel'||id==='crane'){
      duration=id==='wheel'?59:24;
      e.x=clamp(e.x+e.dir*(id==='wheel'?4:4.6),cx+18,cx+462);
    }else if((id==='pin'||id==='coil')&&e.st===19){
      fire(e.x,e.y,e.tx,e.ty+(id==='pin'?-30:0),2.3);
    }
    if(e.st>=duration)go(e,'rest');
  }else if(e.st>48)go(e,'seek');
  if(!alt&&!(leap.includes(id)&&e.state==='strike')){
    const roof=L12.level.plats.find(q=>e.x>=q.x&&e.x<=q.x+q.w&&p.y<=q.y+5);
    e.y+=clamp((roof?roof.y:groundAt(e.x))-h-e.y,-2.5,2.5);
  }
  if(e.state==='rest'&&alt)e.y+=(groundAt(e.x)-alt-e.y)*.063;
}
function draw(e,id,c){
  const img=L12.sprite(id,()=>robot(id)), x=Math.round(e.x),y=Math.round(e.y);
  const a=e.state==='tell',dash=e.state==='strike';
  if(a){
    if(leap.includes(id))ring(e.tx);
    else if(flyBy.includes(id)||id==='drone'||id==='pin'||id==='moth'||id==='coil'){
      for(let j=1;j<11;j++){
        const [u,v]=(flyBy.includes(id)?pathAt(e,id,j/11):
          [M8.lerp(e.x,e.tx,j/11),M8.lerp(e.y,e.ty,j/11)]).map(Math.round);
        RO(u-1,v-1,3,3,'#ffb13c');
      }
    }
  }
  ctx.save();ctx.translate(x,y);
  if(id==='wheel'||id==='pin')ctx.rotate(e.t*e.facing*(dash ? .24 : .042));
  if(a)ctx.scale(1+.05*Math.sin(e.st*.18),.94);
  if(c[1]&&!dash)ctx.rotate(.1*Math.sin(e.t*.14));
  paintGlint(e,()=>M8.px.blitF(img,0,0,-e.facing));
  ctx.restore();
  if(a)warn(x,y-c[4]-17);
}
for(const [id,c] of Object.entries(kinds)){
  const [hp,alt,,w,h]=c;
  ENEMY_TYPES[id+'12']={
    hp,flying:!!alt,melee:true,activateMargin:0,edge:16,
    make(e){go(e,'seek');e.y=groundAt(e.x)-(alt||h);},
    box:e=>({x:e.x-w,y:e.y-h,w:w*2,h:h*2}),
    contact:e=>e.state==='strike'&&['hare','hopper','bell','wheel','kite','rocket','comet','crane'].includes(id)?'hurt':'none',
    update:e=>tick(e,id,c),draw:e=>draw(e,id,c),
    onKill(e,x,y){
      boom(x,y,.67);sparks(x,y,7,'#ffbc46');addScore(hp*40,x,y-14);
      if(DIFF.low(G.p)&&!G.p.dead&&G.time-S.mercy>DIFF.gap(860)){heart(x);S.mercy=G.time;}
    }
  };
}
}
