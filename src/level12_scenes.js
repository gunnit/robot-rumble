'use strict';
// Hand-painted market decorations and illuminated music tokens shared with the storyboard.
{
const {sky,hills,town,pagoda,roof,lantern,garland,floats,bridge,petals,picture,paint,
  ink,sun,red,cream,mint,shade,row,grad,gold,ruby,jade,steel,wick,bot,boompaw,fanfare}=Parade;
const {floor,round,abs,cos,sin,PI}=Math;

const confetti=[0xffef99,0xff5476,0xffc096,0xfc4661];
function blossoms(p,x,y,s){
  const {arc,oval,line,dot}=p,rnd=M8.rng(x+157);
  arc(ink,15,2,[x,y+100],[x+36*s,y+42],[x-8*s,y+31],[x+67*s,y-9]);
  for(let i=0;i<9;i++){
    const u=x+s*(rnd()*119-20),v=y+rnd()*58-20;
    arc(0x401534,5,1,[x+12*s,y+54],[x+19*s,v+10],[u,v]);
    for(let j=0;j<21;j++){
      const a=u+rnd()*37-17,b=v+rnd()*21-10,r=rnd()*8+3;
      oval(a,b,r,r*.75,(dx,dy)=>row([0xffdbac,0xff7595,0xd03167,0x731a52],.5+(dy-v)/24+M8.nz(dx,dy)*.26));
    }
    for(let j=0;j<22;j++){
      const a=u+rnd()*49-23,b=v+rnd()*29-16;
      line(a,b,a+1,b-1,confetti[j%4]);dot(a+2,b,0xffb49d);
    }
  }
}
function stall(p,x,y,w,c){
  const {box,orb,oval,line}=p;
  box(x-w+6,y-78,w*2-12,78,0x371431);
  box(x-w+9,y-56,w*2-18,40,0xff9b44);
  for(let u=x-w+10;u<x+w-9;u+=6)box(u,y-54,2,37,0x7d2934);
  for(let j=0;j<7;j++){
    const u=x-w+16+j*(2*w-32)/6;
    line(u,y-19,u,y-37,ink,2);
    for(let i=0;i<3;i++)orb(u,y-24-i*6,4,4,j%2?ruby:gold);
  }
  box(x-w+5,y-20,w*2-10,20,c);box(x-w+4,y-20,w*2-8,3,cream);
  for(let u=x-w+9;u<x+w-10;u+=12){
    box(u,y-63,10,19,c);oval(u+5,y-45,5,3,c);box(u+2,y-46,6,1,sun);
    box(u+1,y-14,2,11,ink);
  }
  roof(p,x,y-61,w,23,0x194061,0xffb749,true);
  for(const s of [-1,1])lantern(p,x+s*(w-5),y-44,8);
}
function notes(p,x,y,c){
  p.line(x,y,x,y-9,ink,4);p.line(x,y-9,x+7,y-11,ink,4);p.line(x+7,y-11,x+7,y-2,ink,4);
  p.line(x,y,x,y-9,c,2);p.line(x,y-9,x+7,y-11,c,2);p.line(x+7,y-11,x+7,y-2,c,2);
  for(const s of [0,1]){p.oval(x-2+s*7,y-s*2,4,3.3,ink);p.oval(x-2+s*7,y-s*2,3,2.2,c);}
}
function chime(p,x,y){
  p.oval(x,y,16,16,ink);p.orb(x,y,15,15,gold);p.oval(x,y,12,12,ink);
  p.orb(x,y,11,11,jade);notes(p,x-3,y+6,cream);
  p.spark(x-10,y-10,2,cream);
}
function trailing(p,x,y,r){
  for(const s of [-1,1]){
    p.curve(ink,3,[x,y],[x-22,y+s*r*.5],[x-38,y-s*r*.2],[x-52,y+s*r]);
    p.curve(sun,2,[x,y],[x-22,y+s*r*.5],[x-38,y-s*r*.2],[x-52,y+s*r]);
  }
}
function string(p,x,y,u,v){
  p.line(x,y,u,v,ink,4);p.line(x,y,u,v,sun,2);
  for(let i=0;i<8;i++){
    const t=i/8;
    p.box(round(x+(u-x)*t)-1,round(y+(v-y)*t)-1,3,2,i%2?cream:0xe37d2c);
  }
}
function launch(p,x,y){
  const {line,oval,box}=p;
  line(x,y,x,y+14,ink,3);line(x,y,x,y+14,sun);
  lantern(p,x,y+24,12,0x05bcb7,true);
}
function roofWalk(p,x,y,w){
  p.box(x+3,y+7,w-6,104,0x401939);
  for(let u=x+8;u<x+w-10;u+=12){
    p.box(u,y+18,9,24,0xff9b44);p.box(u+1,y+18,5,24,0xffd27a);p.box(u+4,y+18,1,24,ink);
    p.box(u,y+27,10,2,ink);
  }
  for(let i=0;i<3;i++)roof(p,x+floor(w/2),y+17-5*i,floor(w/2)-5*i,8,0x184260,0x66afaf,true);
  p.box(x,y+43,w,5,ink);p.box(x,y+43,w,1,sun);
  for(let u=x+6;u<x+w-4;u+=10){
    p.box(u,y+49,7,32,0x882239);p.box(u+1,y+51,2,27,0xd54731);
    p.box(u,y+50,8,4,0xd97038);
  }
  garland(p,x,y+47,x+w,y+47,12,Math.floor(w/25),4);
  p.box(x+6,y,w-12,3,ink);p.box(x+6,y,w-12,2,sun);p.box(x+10,y,w-20,1,cream);
  for(const u of [x+6,x+w-6])lantern(p,u,y+22,6);
}
Object.assign(Parade,{blossoms,stall,notes,chime,string,launch,roofWalk,trailing,confetti});
}
