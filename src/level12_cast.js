'use strict';
// Characters are separate, reversible pixel sprites. The flying fish doubles as the swing hook's guide.
{
const {picture,paint,ink,cream,sun,mint,red,shade,grad,row}=Parade;
const {floor,round,sin,cos,PI}=Math;
const gold=[0x75212c,0xcc5621,0xf79123,0xffd64b,0xfff9ad];
const steel=[0x141531,0x282748,0x524975,0x818caa,0xc0e4eb];
const ruby=[0x530e37,0x9a1238,0xd92b27,0xfb5430,0xff9566];
const jade=[0x071e3c,0x064c61,0x009793,0x1eddb5,0xb7ffe0];
const pearl=[0x753e61,0xc48885,0xf3c794,0xffedc4,0xfffff1];
function jewel(p,x,y,r,c){
  p.oval(x,y,r+2,r+2,ink);p.oval(x,y,r+1,r+1,sun);
  p.orb(x,y,r,r,[ink,shade(c,-.4),c,shade(c,.32)]);
  p.box(x-r*.5,y-r*.56,Math.max(1,round(r*.65)),Math.max(1,round(r*.41)),0xffffff);
}
function gear(p,x,y,r){
  for(let i=0;i<8;i++){
    const a=PI*i/4, u=x+r*cos(a),v=y+r*sin(a);
    p.box(u-2,v-2,5,5,ink);p.box(u-1,v-1,3,3,steel[2]);
  }
  p.oval(x,y,r+1,r+1,ink);p.orb(x,y,r,r,steel);jewel(p,x,y,r*.47,red);
}
function wick(){
  return picture(42,32,24,16,p=>{
    const {orb,oval,poly,line,dot}=p;
    poly(0xff6e1d,[-6,0],[-21,-9],[-18,-1],[-13,1],[-20,8],[-11,7]);
    line(-18,-6,-10,0,sun);line(-16,6,-9,2,sun);
    poly(sun,[-4,-3],[-9,-9],[1,-7],[6,-3]);
    orb(0,0,11,7,gold);orb(5,0,7,6,pearl);
    oval(7,-1,2.4,3.2,ink);dot(7,-3,cream);oval(3,3,2,1.2,red);
    poly(red,[-1,1],[-9,1],[-6,6]);line(-7,1,-2,2,sun);
    jewel(p,1,-8,2,mint);line(10,2,11,2,ink);
  });
}
function bot(kind){
  return picture(78,66,38,33,p=>{
    const {box,oval,line,orb,poly,arc,curve}=p;
    if(kind==='hare'){
      for(const x of [-9,3]){
        arc(ink,4,3,[x,-5],[x+5,-20],[x+14,-23]);
        arc(pearl[3],3,2,[x,-5],[x+5,-20],[x+14,-23]);
        line(x+3,-12,x+11,-21,red,2);
      }
      orb(10,6,8,7,ruby);gear(p,12,12,5);gear(p,-7,12,5);
      orb(-1,-1,15,12,pearl);oval(-6,0,10,6,ink);
      box(-13,-2,3,4,sun);box(-7,-2,3,4,sun);jewel(p,8,-2,4,red);
      box(-9,6,5,2,ink);box(-8,6,3,2,cream);
    }
    if(kind==='kite'){
      for(const s of [-1,1]){
        for(let i=0;i<4;i++){
          const x=22-i*6;
          poly(ink,[x-9,s*4],[x+8,s*(24-i*3)],[x-11,s*(17-i*3)],[-14,s*3]);
          poly(i%2?steel[3]:pearl[3],[x-8,s*4],[x+5,s*(21-i*3)],[x-10,s*(15-i*3)],[-13,s*3]);
          line(x-7,5*s,x+2,(18-i*3)*s,ruby[2]);
        }
      }
      orb(0,0,16,6,steel);poly(sun,[-12,-2],[-25,3],[-11,3]);
      orb(-9,-2,8,6,ruby);oval(-11,-1,4,3,ink);box(-14,-2,5,2,sun);
      jewel(p,5,0,4,mint);arc(red,2,1,[14,0],[22,-6],[24,4],[33,0]);
    }
    if(kind==='drone'){
      line(0,-12,0,-18,ink,3);orb(0,-18,16,2,steel);orb(0,-18,3,3,gold);
      orb(0,0,13,15,ruby);
      for(let x=-10;x<=10;x+=5)curve(ink,1,[x/2,-13],[x*1.6,0],[x/2,13]);
      box(-12,-6,24,11,ink);box(-9,-4,4,5,sun);box(0,-4,4,5,sun);
      box(-6,9,12,6,steel[1]);box(-5,9,10,2,sun);line(0,15,0,21,red,3);
      for(const s of [-1,1])gear(p,s*13,1,4);
    }
    if(kind==='wheel'){
      for(let i=0;i<8;i++){
        const a=i*PI/4,x=17*cos(a),y=17*sin(a);
        poly(sun,[x*.75,y*.75],[x*1.32-y*.4,y*1.32+x*.4],[x*.75-y*.6,y*.75+x*.6]);
      }
      orb(0,0,17,17,ruby);oval(0,0,14,14,ink);orb(0,0,12,12,gold);
      oval(0,0,8,8,ink);box(-7,-2,11,4,red);box(-5,-1,6,2,sun);
    }
    if(kind==='rocket'){
      poly(0x349abb,[0,0],[21,-16],[18,-3],[27,8],[6,6]);
      poly(sun,[7,0],[20,-10],[17,0],[23,6]);orb(0,0,20,10,jade);
      for(const i of [3,9])curve(sun,2,[i,-8],[i+6,0],[i,8]);
      orb(-12,0,10,10,steel);oval(-14,0,7,5,ink);box(-20,-2,8,3,red);
      jewel(p,-5,-5,3,sun);poly(red,[-3,2],[9,9],[-1,10]);
    }
  });
}
// The drum is part of the dance costume. Sticks announce the next floor wave.
function drum(p,x,y,r){
  p.oval(x,y,r+2,r+2,ink);p.orb(x,y,r+1,r+1,ruby);
  p.oval(x,y,r-3,r-3,sun);p.oval(x,y,r-5,r-5,0x6e2d38);
  p.orb(x,y,r-6,r-6,pearl);
  for(let i=0;i<16;i++){
    const a=PI*i/8;
    p.oval(x+(r-2)*cos(a),y+(r-2)*sin(a),1.3,1.3,cream);
  }
  for(let i=0;i<3;i++){
    const a=PI*i*2/3,u=x+cos(a)*r*.27,v=y+sin(a)*r*.27;
    p.arc(0xae1c32,r*.12,.3,[u,v],[x+r*.5*cos(a+.5),y+r*.5*sin(a+.5)],[x+r*.35*cos(a+1.6),y+r*.35*sin(a+1.6)]);
  }
}
function boompaw(strike=false){
  return picture(184,158,92,155,p=>{
    const {orb,oval,line,poly,arc,curve,box}=p;
    // Legs and the curled cloth tail.
    arc(ink,11,5,[18,-35],[88,-18],[44,-103],[69,-85]);
    arc(red,9,3,[18,-35],[88,-18],[44,-103],[69,-85]);
    orb(68,-85,8,8,pearl);
    for(const s of [-1,1]){
      gear(p,27*s,-18,10);orb(28*s,-7,16,7,ruby);
      for(let i=0;i<3;i++)orb(28*s-10+i*7,-5,4,4,gold);
    }
    orb(0,-44,39,33,ruby);
    drum(p,-6,-32,26);
    const sticks=strike?[[-44,-41,-14,-32],[42,-43,4,-35]]:[[-44,-41,-76,-85],[42,-43,60,-62]];
    for(const [x,y,a,b] of sticks){
      line(x,y,a,b,ink,7);line(x,y,a,b,0xcb7533,5);line(x-1,y,a-1,b,sun);
      orb(a,b,10,10,ruby);oval(a-2,b-2,6,5,sun);orb(x,y,13,12,gold);gear(p,x,y,8);
    }
    // Ruffled collar, hinged scalloped ears, a pair of rolling eyes and a brass jaw.
    for(let i=0;i<14;i++)orb(-9+37*cos(i*.45),-81+22*sin(i*.45),10,10,pearl);
    for(const s of [-1,1]){
      const x=-9+s*34;
      orb(x,-114,17,19,ruby);orb(x,-114,12,14,gold);orb(x,-114,8,9,jade);
    }
    orb(-9,-93,43,33,ruby);
    for(const s of [-1,1]){
      const x=-10+s*21;
      for(let j=0;j<7;j++)orb(x-18+6*j,-109-9*sin(j*PI/6),6,6,pearl);
      oval(x,-94,20,20,ink);orb(x,-95,18,18,gold);
      oval(x,-94,15,15,ink);oval(x,-94,13,13,cream);
      oval(x-3,-93,10,10,ink);oval(x-3,-93,7,7,0x1cd7b5);oval(x-4,-93,5,5,ink);
      oval(x-8,-97,3,3,0xffffff);box(x,-91,2,2,cream);
      curve(ink,3,[x-15,-111-6*s],[x,-115],[x+15,-111+6*s]);
      curve(sun,2,[x-15,-113-6*s],[x,-117],[x+15,-113+6*s]);
    }
    poly(gold[1],[-18,-117],[-23,-141],[-10,-131],[-3,-145],[0,-128],[11,-138],[3,-114]);
    jewel(p,-7,-121,7,mint);
    oval(-11,-72,30,12,ink);orb(-11,-64,21,4,ruby);
    for(let i=0;i<6;i++)box(-30+i*7,-76,5,6,cream);
    for(const s of [-1,1]){
      const x=-11+s*24;
      arc(cream,5,2,[-11,-80],[x,-75],[x+s*8,-80],[x+s*6,-86]);
      poly(cream,[x-3,-74],[x,-62],[x+4,-74]);
    }
    orb(-11,-83,13,7,jade);
    oval(-16,-82,3,2,ink);oval(-7,-82,3,2,ink);
    for(let i=0;i<5;i++)arc(i%2?cream:sun,2,0,[-20+5*i,-61],[-16+5*i,-54],[-21+5*i,-48]);
  });
}
function fanfare(){
  return picture(244,178,122,174,p=>{
    const {orb,oval,line,poly,arc,curve}=p;
    for(let j=-6;j<=6;j++){
      const a=j*.247,s=sin(a),c=cos(a),r=115-Math.abs(j)*3;
      const at=(d,w=0)=>[round(d*s+w*c),round(-45-d*c+w*s)];
      const col=j%2?0x098696:0x26629c;
      for(const [w,color] of [[16,ink],[15,0xeb9834],[13,col]]){
        poly(color,at(8),at(r*.94,w),at(r+5,w*.8),at(r+10),at(r+5,-w*.8),at(r*.94,-w));
      }
      for(let d=40;d<r-10;d+=8){
        const w=d*.104;
        line(...at(d),...at(d+8,w),0x6ed5b9);line(...at(d),...at(d+8,-w),0x173b6d,2);
      }
      line(...at(25),...at(r),sun,2);
      const [x,y]=at(r-7);
      oval(x,y,12,12,ink);orb(x,y,11,11,jade);oval(x,y,8,8,sun);
      oval(x,y,7,7,0x4f146b);jewel(p,x,y,4,j%3===0?red:mint);
      oval(...at(r+5),2,2,cream);
    }
    for(const s of [-1,1]){
      line(11*s,-28,15*s,-5,ink,7);line(11*s,-28,15*s,-5,sun,3);
      orb(14*s-4,-4,12,4,gold);
    }
    orb(0,-43,36,29,jade);orb(-7,-40,24,25,steel);
    for(const s of [-1,1]){
      for(let i=3;i>=0;i--){
        const x=s*(64-i*8);
        arc(ink,9,1,[s*14,-47],[x,-36],[x,-57+i*9]);
        arc(i%2?mint:jade[2],7,.6,[s*14,-47],[x,-36],[x,-57+i*9]);
        curve(sun,1,[s*14,-47],[x,-36],[x,-57+i*9]);
      }
      gear(p,s*26,-45,10);
    }
    arc(ink,14,11,[-6,-53],[21,-83],[-31,-76],[-15,-101]);
    arc(0x185489,12,9,[-6,-53],[21,-83],[-31,-76],[-15,-101]);
    curve(mint,3,[-13,-58],[7,-84],[-30,-73],[-20,-96]);
    for(let i=-1;i<2;i++){
      line(-13,-100,8+i*12,-126+i*4,sun,2);
      jewel(p,8+i*12,-126+i*4,4,ruby[4]);
    }
    orb(-18,-100,20,14,jade);poly(ink,[-28,-103],[-58,-94],[-26,-90]);
    poly(sun,[-28,-102],[-54,-95],[-28,-94]);oval(-21,-101,10,7,ink);
    line(-29,-104,-16,-98,red,4);line(-29,-105,-16,-99,sun,2);jewel(p,-4,-99,5,sun);
    jewel(p,-7,-40,13,mint);
  });
}
Object.assign(Parade,{gold,pearl,ruby,jade,steel,jewel,gear,bot,wick,drum,boompaw,fanfare});
}
