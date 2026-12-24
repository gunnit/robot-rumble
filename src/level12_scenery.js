'use strict';
{
// The sky and town are cached separately. Near buildings scroll faster than the horizon.
// Only tile repeats, swings, lanterns and the articulated spine move on every frame.
const Math=globalThis.Math;
const {floor,round,abs,sin,cos,PI}=Math;
const {px,nz,glow,memo}=M8;
const {s:S,level:lv,BEAT,SWING,FAN,DASH,MASK,anchors,clamps,sprite}=L12;
const {sky,hills,town,pagoda,roof,lantern,garland,floats,bridge,blossoms,drum,launch,
  picture,paint,ink,cream,mint,red,sun,gold,ruby,jade}=Parade;
const {blit,blitF}=px;
const layer=(w,h,paint,ox=0,oy=0)=>memo(()=>px.mk(picture(w,h,ox,oy,paint,false),false));
const horizon=[
  [186,101,32,137,37,0x773557,210],[132,108,43,153,13,0x461639,199],
  [323,78,34,161,402,0x332455,251],[183,100,38,154,7,0x143050,232],
  [376,119,35,204,5,0x161340,265],[119,124,57,182,117,0x16183d,234]
].map(([x,y,r,v,seed,c,base],k)=>layer(W,H,p=>{
  sky(p,k,x,y,r);hills(p,k,v,seed,c);
  if(k===0)pagoda(p,291,182,24,5,0x974859,0xffd68b);
  if(k===1)pagoda(p,239,181,17,5,0x6f2547,0xf38745);
  if(k===2)pagoda(p,290,226,19,5,0x4c376d,0xe38784);
  if(k===5)pagoda(p,190,228,17,5,0x301e53,0xbb6873);
  town(p,k,base,seed+21,k===1);
}));
const tower=[0x492445,0x39162f,0x281b46,0x14305a,0x351e46,0x252044].map((c,k)=>
  layer(102,250,p=>pagoda(p,0,0,k===5?30:37,k<2?5:6,c,0xffae55,true),51,243));
const blossom=layer(184,248,p=>{
  p.arc(ink,19,12,[15,165],[9,115],[0,98]);
  blossoms(p,0,0,1);
},30,51);
const span=layer(490,122,p=>garland(p,-5,9,485,9,55,14,5));
const redDeck=layer(290,108,p=>bridge(p,0,288,0,0xac3930,false),0,30);
const rail=layer(290,108,p=>bridge(p,0,288,0,0xac3930),0,30);
const blueDeck=layer(290,108,p=>bridge(p,0,288,0,0x256282,true),0,30);
const hook=layer(72,73,p=>launch(p,0,0),36,1);
const drumPost=layer(106,234,p=>{
  p.box(-7,0,14,221,ink);p.box(-5,0,10,220,0x9e2131);p.box(-3,0,3,220,red);
  for(const y of [63,122,174,207]){p.box(-8,y,16,5,ink);p.box(-7,y,14,3,sun);}
  p.line(0,71,34,71,ink,6);p.line(0,70,34,70,sun);
  p.line(34,70,34,100,ink,2);lantern(p,34,105,14);drum(p,0,195,31);
},40,0);
const net=layer(98,49,p=>{
  for(let x=-32;x<108;x+=8){
    p.line(x,0,x+19,24,0xca5152,2);p.line(x,0,x-19,24,0xf9bd59,2);
  }
  p.box(0,0,98,3,sun);p.box(0,0,98,1,cream);
});
const band=layer(650,80,p=>Parade.spine(p,()=>8,-35,679));
const clampArt=layer(60,47,p=>{
  for(const s of [-1,1]){
    const u=s*16;
    p.line(u,0,u+s*4,-23,ink,12);p.line(u,0,u+s*4,-23,0xee1743,8);
    p.poly(ink,[u+11*s,-30],[u-12*s,-23],[u+6*s,-14]);
    p.poly(0xff1332,[u+8*s,-28],[u-9*s,-23],[u+6*s,-17]);
    p.line(u+5*s,-26,u-5*s,-23,cream,2);p.oval(u,0,9,10,ink);p.orb(u,0,7,8,ruby);
  }
  p.box(-21,-6,43,13,ink);
  for(let i=0;i<5;i++)p.line(-18+i*8,3,-13+i*8,-3,sun,4);
},30,32);
const wick=()=>sprite('wick',Parade.wick);
const coin=layer(42,44,p=>Parade.chime(p,0,0),21,22);
const menu=()=>blit(horizon[5](),0,0);
function skyPass(k,cx){
  blit(horizon[k](),0,0);
  const local=cx-lv.sections[k].x;
  if(k===1||k===3||k===5){
    blit(tower[k](),22,209);blit(tower[k](),465,218);
  }else{
    for(let i=-1;i<=2;i++){
      const x=round((k===0?38:73)+i*342-(local*.3)%342);
      if(x>-50&&x<530)blit(tower[k](),x,211+(i&1)*26);
    }
  }
  if(k===0||k===1)blit(span(),0,0);
  L12.arena(k);
  if(k===0){
    for(let i=0;i<5;i++){
      const x=round(i*390-local*.64);
      if(x>=-155&&x<635)blitF(blossom(),x,51+i%3*12,i%2?-1:1);
    }
  }
  if(k===4){
    // A distant loop of the same dragon. Keep the HUD clear.
    for(let x=0;x<W;x+=4){
      const y=round(59+19*sin((x+local*.5)/72+G.time*.023));
      ctx.drawImage(band().img,(x+floor(local*.32))%560,0,5,69,x,y-10,4,22);
    }
  }
}
function drawBG(cx){
  let k=0;
  while(k<5&&cx>=lv.sections[k+1].x)k++;
  skyPass(k,cx);
  if(k<5){
    const d=lv.sections[k+1].x-cx;
    if(d<210){ctx.save();ctx.globalAlpha=1-d/210;skyPass(k+1,cx);ctx.restore();}
  }
  for(let i=0;i<(k===5?65:23);i++){
    const x=floor((nz(i,55)*1350-cx*.17+1400+4*sin(G.t*.012+i))%500)-10;
    const y=round(220-((nz(i,56)*219+G.time*(.11+.18*nz(i,17)))%226));
    const r=i%5?1:2;
    R(x,y,2*r,3*r,'#e55240');R(x,y,2*r,r,'#ffd174');R(x,y+r,2*r-1,r,'#fff8cd');
    if(r===2)glow(x,y,10,'#ff8032',.3);
  }
  for(let i=0;i<29;i++){
    const x=floor((10000+nz(i,57)*507-G.time*.52-cx*.85)%507);
    const y=floor((nz(i,58)*287+G.time*.32+3*sin(i+G.time*.06))%287);
    R(x,y,2+i%2,1,i%3?'#ffc365':'#ff789d');
  }
  // An opaque strip keeps lanterns and high clouds out of the counters.
  R(0,0,480,32,'rgba(12,13,38,.68)');
}
function drawBehind(cx){
  L12.festival(cx);
  if(cx+W>BEAT-40&&cx<BEAT+520){
    blit(drumPost(),BEAT+16,0);blitF(drumPost(),BEAT+464,0,-1);
  }
  if(cx+W>MASK&&G.enemies.some(e=>e.type==='brassjaw')){
    const b=G.enemies.find(e=>e.type==='brassjaw');
    for(let i=0;i<18;i++){
      const x=round(b.x+48+i*6),y=round(b.y+23+i*3+13*sin(i*.27+G.time*.039));
      RO(x,y,10,7,'#787593');R(x+2,y,4,2,'#b3cde3');
    }
    const a=band().img;
    for(let j=0;j<175;j+=3){
      const y=round(b.y+43-34*sin(j*.018+G.time*.022));
      ctx.drawImage(a,j,0,3,69,round(b.x+14+j),y,3,69);
    }
  }
}
function drawGround(cx){
  const lo=Math.max(0,cx-3),hi=Math.min(lv.end,cx+484);
  const deck=(tex,x0,x1,stride=288)=>{
    if(hi<=x0||lo>=x1)return;
    const s=tex();
    for(let x=x0+Math.max(0,floor((lo-x0)/stride))*stride;x<Math.min(hi,x1);x+=stride){
      for(let u=x;u<Math.min(x+stride,x1);u+=12){
        const w=Math.min(12,x1-u);
        ctx.drawImage(s.img,u-x+s.ox,0,w,s.h,u,round(groundAt(u+w/2))-s.oy,w,s.h);
      }
    }
  };
  deck(rail,0,BEAT);deck(redDeck,BEAT,SWING);deck(net,SWING,FAN,96);
  deck(blueDeck,FAN,DASH);deck(redDeck,MASK,lv.end);
  if(hi>DASH&&lo<MASK){
    const a=band().img;
    for(let x=Math.max(DASH,lo-lo%3);x<Math.min(hi,MASK);x+=3){
      ctx.drawImage(a,(x-DASH)%594,0,3,69,x,round(groundAt(x+1))-8,3,69);
    }
    for(const x of clamps)if(x>lo-30&&x<hi+30&&!S.spent.has(x)){
      const y=round(groundAt(x));
      blit(clampArt(),x,y);
      if(x-G.p.x<135&&x-G.p.x>-35)L12.warn(x,y-44);
    }
  }
  for(const a of anchors){
    if(G.winT||a<lo-30||a>hi+30)continue;
    R(a-1,0,3,50,'#110e2a');R(a,0,1,50,'#ffd451');
    blit(hook(),a,42);glow(a,66,26,'#1cfbd7',.3);
    if(abs(a-G.p.x)<87&&!S.swing)text('Z',a,92,'#ffef9d',1,'center');
  }
  if(S.swing&&G.p){
    const q=S.swing,p=G.p;
    ctx.save();ctx.beginPath();ctx.moveTo(q.a,78);ctx.lineTo(round(p.x)-5,round(p.y)-20);
    ctx.strokeStyle='#151226';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffdb51';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    for(let i=1;i<7;i++){
      R(round(M8.lerp(q.a,p.x-5,i/7))-1,round(M8.lerp(78,p.y-20,i/7)),3,2,'#fff6b8');
    }
  }
}
function friend(){
  // Wick's big friend, with the lock and the red faceplate gone.
  return picture(148,106,76,51,p=>{
    for(let j=-1;j<2;j++){
      p.arc(sun,6,1,[4,-16],[7+j*10,-39],[31+j*12,-46]);
      p.arc(cream,3,.2,[13,15],[36,21],[59,6+j*15]);
    }
    for(let j=0;j<8;j++)p.orb(31+13*sin(j*.5),-31+j*9,13,12,gold);
    p.orb(0,0,42,34,jade);p.orb(-30,9,26,17,jade);
    p.oval(-45,6,4,3,ink);p.oval(-32,5,4,3,ink);
    p.orb(-16,-9,16,17,[0xffd064,cream,0xffffff]);p.oval(-20,-8,10,12,ink);
    p.oval(-24,-13,4,4,0xffffff);p.oval(-18,-5,2,2,cream);
    p.curve(ink,3,[-48,18],[-18,34],[1,10]);p.oval(5,9,6,3,0xff8c79);
    p.arc(sun,3,.4,[-42,12],[-70,15],[-52,-23],[-72,-16]);
    p.arc(cream,4,.4,[-30,21],[-50,43],[-17,50],[-18,33]);
    Parade.jewel(p,12,-27,6,sun);
  });
}
// the free dragon with its long tail, facing left, head at (x, y)
function freeDragon(x,y,t,len=165){   // len: how much of its back shows (Mission 13 flies on it)
  for(let j=len;j>=0;j-=3){
    ctx.drawImage(band().img,j,0,3,69,x+30+j,y-26+round(21*sin(t*.06+j/37)),3,58);
  }
  blit(sprite('smile',friend),x,y);
}
// for the scene into this mission (scenes_more.js)
L12.cast={dragon:freeDragon,mask:(x,y)=>blit(sprite('brassjaw',Parade.head),round(x),round(y)),wick:(x,y)=>blit(wick(),round(x),round(y)),sky:k=>blit(horizon[k](),0,0)};
function ending(){
  const t=S.win;
  const x=round(480-Math.min(1,t/80)*147),y=round(118+sin(t*.061)*6);
  freeDragon(x,y,t);
  blit(wick(),x-112,y-8);
  for(let i=0;i<6;i++)if(i< G.freed.size){
    const a=t*.033+i*PI/3;
    blit(coin(),x-144+round(97*cos(a)),y+round(52*sin(a)));
  }
  L12.curtain(t);
  if(t>54)M8.bubble(x-21,y-40,'THANK YOU!','#196e68');
  text(G.freed.size===6?'FULL BAND!  ENCORE!':'THE DRAGON IS FREE!',240,191,'#ffed91',2,'center');
}
function front(cx){
  const p=G.p;
  if(G.winT){ending();return;}
  if(p.dead||G.intro)return;
  const x=clamp(round(p.x-cx)-42,21,450),y=round(p.y-57+sin(G.time*.073)*4);
  blit(wick(),x,y);
  if(S.catGuard)M8.px.blit(L12.cat(),clamp(round(p.x-cx)+27,20,456),round(p.y-8));
  const help=L12.guidance()||(S.tt>0?S.tip:'');
  if(help&&!G.warnT&&(!G.big||S.near)){
    const w=help.length*6+19;
    R(floor((W-w)/2),246,w,17,'rgba(13,10,39,.91)');
    text(help,240,251,'#fff09c',1,'center');
  }
}
function hud(){
  if(G.intro)return;
  panel(234,4,138,28);
  const d=L12.district();
  text(d?(L12.open(d)?'GATE OPEN':'NOTE / P MAP'):'PARADE BAND',241,8,'#ffe495');
  for(let j=0;j<6;j++){
    const x=241+j*21;
    const c=G.freed.has(j)?'#69ffce':d&&d.i===floor(j/2)?'#ffd769':'#565375';
    R(x,20,17,6,'#182240');R(x+1,21,15,4,c);
    if(!G.freed.has(j))R(x+2,22,13,2,'#262140');
  }
  text(G.freed.size+'/6',365,8,'#fffada',1,'right');
}
let introT=0;
const intro={
  start(){introT=0;G.introKeys={};},
  update(){
    introT++;
    if(introT===54||introT===68)Snd.tone('triangle',introT===54?587:740,introT===54?587:740,.5,.14);
    if(introT>=242||(introT>8&&tap('ok'))){
      G.banner={s:'LANTERN MARKET',t:184};S.tt=247;return true;
    }
    return false;
  },
  draw(){
    const t=introT;
    blit(horizon[1](),0,0);
    for(let i=0;i<22;i++)R(floor((nz(i,89)*W+t*.6)%W),202+i*3,11,1,'#fc945e');
    L11.drawPaddles(92+Math.min(1,t/100)*40,205+sin(t*.09)*2,1,floor(t/14)%2,0);
    blit(rail(),289,206);
    drawHero(HEROES[G.hero],347,206,-1,{pose:'idle',t,aim:'fwd'});
    const x=round(146+Math.min(1,t/142)*130),y=round(133+12*sin(t*.045));
    blit(wick(),x,y);
    if(t>57)M8.bubble(x,y-19,t<137?'THE SONG IS GONE!':'SAVE OUR DRAGON!','#9f2b38');
    R(0,0,480,37,'#100d26');R(0,227,480,43,'#100d26');
    text('SKY DRAGON PARADE',240,11,'#ffd564',2,'center');
    text(t<125?'WICK WHISTLES. NO ONE ANSWERS.':'WIN A NOTE AT EITHER DOOR. P OPENS YOUR MAP.',240,235,'#fff6cb',1,'center');
    text('ENTER TO SKIP',240,252,'#aff3eb',1,'center');
  }
};
Object.assign(lv,{
  menuBG:menu,drawBG,drawBehind,drawGround,drawPlat:L12.ledge,drawFront:front,drawHUD:hud,intro,
  preview(x,y,w,h){
    ctx.drawImage(horizon[5]().img,52,48,186,141,x,y,w,h);
    const s=sprite('brassjaw',Parade.head);
    ctx.drawImage(s.img,x+w-110,y+16,117,72);blit(wick(),x+17,y+44);
  },
  drawWinExtras(){
    blit(wick(),91,143);
    for(let j=0;j<G.freed.size;j++){
      const x=189+j*20;
      drawStar(x,202+round(2*sin(j+G.endT*.08)),5,'#72ffcf');
    }
  }
});
}
