'use strict';
// Sky Dragon Parade. A paint box for the six views of the harbour.
// Coordinates and palettes stay in the game's integer pixel buffers until the final blit.
var Parade = {};
{
const {px, mixI:mix, nz, rng, fbm, lerp} = M8;
const {floor, round, abs, sin, cos, PI, pow, sqrt} = Math;
const ink=0x100e23, cream=0xfff6c6, sun=0xffd662, red=0xff5135, mint=0x6ffff0;
const grad=(a,b,t)=>mix(a,b,clamp(t,0,1));
const shade=(c,t)=>grad(c,t<0?ink:cream,abs(t));
const row=(a,t)=>{
  const v=clamp(t,0,1)*(a.length-1), i=floor(v);
  return grad(a[i],a[Math.min(a.length-1,i+1)],v-i);
};
function brush(b) {
  const box=(x,y,w,h,c)=>px.rect(b,x,y,w,h,c);
  const dot=(x,y,c)=>px.put(b,x,y,c);
  const oval=(x,y,w,h,c)=>px.oval(b,x,y,w,h,c);
  const line=(x,y,u,v,c,t=1)=>px.line(b,x,y,u,v,c,t);
  const poly=(c,...p)=>px.poly(b,p,c);
  const curve=(c,t,...p)=>{
    const pts=px.bez(p,24);
    for(let i=1;i<pts.length;i++) line(...pts[i-1],...pts[i],c,t);
  };
  const arc=(c,r,s,...p)=>px.tube(b,px.bez(p,24),r,s,c);
  function orb(x,y,w,h,cols) {
    oval(x,y,w,h,(u,v)=>row(cols, round(7*(1-((u-x)/w+.28)**2*.48-((v-y)/h+.34)**2*.56))/7));
  }
  function shine(x,y,r,c,a=.65) {
    for(let v=Math.max(-b.oy,floor(y-r));v<y+r && v<b.h-b.oy;v++)
      for(let u=Math.max(-b.ox,floor(x-r));u<x+r && u<b.w-b.ox;u++){
        const d=((v-y)**2+(u-x)**2)/(r*r), old=px.get(b,u,v);
        if(d<1 && old!==px.NONE) dot(u,v,grad(old,c,(1-sqrt(d))**2*a));
      }
  }
  const spark=(x,y,r,c)=>{line(x-r,y,x+r,y,c);line(x,y-r-1,x,y+r+1,c);dot(x,y,0xffffff);};
  return {b,box,dot,oval,line,poly,curve,arc,orb,shine,spark};
}
function picture(w,h,ox,oy,paint,edge=true){
  const b=px.buf(w,h,ox,oy);
  paint(brush(b));
  if(edge)px.outline(b,ink);
  return b;
}
const paint=(p,art,x,y,flip=false)=>px.stamp(p.b,flip?px.flip(art):art,x,y);
const skyColours=[
  [0x396495,0xff9983,0xffd48c,0xfff5b0,0xfea578],
  [0x34245f,0x972d63,0xe44957,0xff954d,0xffdf8f],
  [0x181545,0x393887,0x8562b4,0xff9297,0xffda96],
  [0x071638,0x173e67,0x3479a1,0x78cad8,0xf5c1a8],
  [0x171435,0x44326e,0x994b95,0xff666a,0xffbb60],
  [0x060c30,0x151850,0x303589,0x734a95,0xe06484]
];
function sky(p,k,x,y,r){
  const {box,oval,line,dot,shine,spark}=p, a=skyColours[k], rnd=rng(731+13*k);
  for(let j=0;j<H;j++)box(0,j,W,1,row(a,j/185));
  for(let i=0;i<130;i++){
    const u=floor(rnd()*480), v=floor(rnd()*137);
    const c=grad(row(a,v/185),cream,rnd()*.65);
    if(i%20===0)spark(u,v,1,c);else dot(u,v,c);
  }
  const moon=k>1, fg=moon?0xfff9c9:0xffffcf;
  shine(x,y,r*2.7,moon?0x84bfff:0xffaf29,.62);
  for(const [d,c] of [[6,.14],[2,.4],[0,1]]) oval(x,y,r+d,r+d,(u,v)=>grad(px.get(p.b,u,v),fg,c));
  if(moon)for(let i=0;i<42;i++){
    const ang=rnd()*PI*2, d=r*(.45+rnd()*.45), s=(1+rnd()*r*.09);
    oval(x+sin(ang)*d,y+cos(ang)*d,s,s*.8,grad(fg,0xffc7a8,.32));
  }
  // Wisps interrupted by banks of rolled cloud with a narrow, sunlit lip.
  for(let i=0;i<62;i++){
    const u=floor(rnd()*W),v=floor(rnd()*120+42);
    if(abs(v-y)<r*.93 && abs(u+30-x)<r+35)continue;
    box(u,v,round(10+rnd()*50),1,grad(row(a,v/185),fg,.2));
  }
  for(let i=0;i<12;i++){
    const u=floor(rnd()*560-40),v=floor(rnd()*86+66);
    const r0=8+rnd()*19, sign=u<x?-1:1;
    if(abs(u-x)<r*.9 && abs(v-y)<r*.92)continue;
    const c=grad(row(a,v/185),a[0],.22), lit=grad(row(a,v/185),fg,.63);
    for(let j=0;j<7;j++){
      const z=1-j/8,w=r0*z, dx=u+j*r0*.76*sign;
      const h=w*(.3+rnd()*.33);
      oval(dx,v,w,h,(xx,yy)=>yy>v?null:yy<v-h+1.4||abs(xx-dx)>w-2?lit:grad(c,row(a,v/185),.24));
      if(j%2===0)box(dx-w,v,round(w*2.7),1,lit);
    }
  }
}
function hills(p,k,y,seed,base) {
  const a=skyColours[k], rnd=rng(seed);
  for(let i=0;i<3;i++){
    const c=grad(a[2],base,.24+i*.23);
    for(let x=0;x<W;x++){
      const z=(fbm(x/(67-8*i),i,seed,4)-.45);
      const top=floor(y+i*22-104*z-100*z*z);
      p.box(x,top,1,135,(x%3===0 && nz(x,i)>.9)?shade(c,.025):c);
      p.dot(x,top,shade(c,.15));
    }
  }
  for(let i=0;i<55;i++){
    const x=rnd()*W,y1=y+10+rnd()*45;
    p.box(x,y1,floor(4+rnd()*33),1,grad(px.get(p.b,x,y1),a[4],.35));
  }
}
// Upturned tile courses. A smaller version on the distant skyline uses the same profile.
function roof(p,x,y,w,h,c,trim,detail=false) {
  const {box,dot,line}=p;
  for(let dx=-w;dx<=w;dx++){
    const t=abs(dx/w), lip=floor(y-t**5*h*.47);
    const top=round(lip-h*(1-t**.67));
    const rib=detail&&(dx+2*w)%5<1;
    box(x+dx,top,1,lip-top+2,rib?shade(c,.22):shade(c,.04+.08*t));
    box(x+dx,lip,1,3,shade(c,-.55));
    dot(x+dx,lip,trim);
    if(detail){
      dot(x+dx,top,shade(c,.38));
      if(dx%4===0)box(x+dx,lip+2,2,2,shade(trim,-.32));
      if(t<.68)dot(x+dx,floor(lip-(lip-top)*.34),shade(c,-.33));
    }
  }
  for(const s of [-1,1]){
    line(x+s*(w-3),y-h*.36,x+s*(w+1),y-h*.65,c,2);
    p.oval(x+s*(w+1),y-h*.7,1.3,1.6,trim);
  }
}
function pagoda(p,x,base,w,n,c,lit,close=false){
  const {box,line,dot}=p;
  const h=round(w*.75);
  for(let j=0;j<n;j++){
    const r=w-2*j, y=base-(j+1)*h, d=round(r*.68);
    box(x-d,y,d*2+1,h,c);
    box(x-d,y+h-3,d*2,2,shade(c,-.28));
    for(let i=-d+2;i<d-2;i+=close?7:4){
      const lamp=nz(i+j,x)>.16?lit:shade(c,.14);
      box(x+i,y+4,close?4:2,Math.max(1,h-8),lamp);
      if(close){
        box(x+i,y+6,4,1,shade(lamp,-.44));box(x+i+2,y+4,1,h-8,shade(lamp,-.37));
        box(x+i,y+h-9,4,1,c);
        box(x+i,y+round(h*.49),4,1,shade(lamp,-.58));
        box(x+i-1,y+3,1,h-6,shade(c,.25));
      }
    }
    if(close){
      box(x-d-3,y+h-6,d*2+7,2,shade(c,-.45));box(x-d-3,y+h-6,d*2+7,1,shade(c,.39));
      box(x-d-2,y+3,d*2+5,2,shade(c,-.5));
      box(x-d-3,y+h-2,d*2+7,2,shade(c,-.45));
    }
    roof(p,x,y,r,Math.max(4,round(h*.87)),c,grad(c,lit,.68),close);
    if(close)for(const dir of [-1,1]){
      const u=x+dir*(r-5);
      line(u,y-1,u,y+6,c);
      p.oval(u,y+6,1.6,2.4,lit);
      dot(u,y+9,lit);
    }
  }
  const v=base-n*h-h*.77;
  line(x,v,x,v-w*.55,c);p.oval(x,v-w*.45,1.6,1.5,lit);
}
function town(p,k,y,seed,water=false){
  const rnd=rng(seed),a=skyColours[k];
  for(let i=0;i<3;i++){
    const c=grad(a[1],0x100d2b,.29+i*.28),l=grad(c,a[4],.44+i*.18);
    for(let x=-15;x<500;){
      const w=floor(7+rnd()*12),h=floor(8+rnd()*15);
      const v=y-30+i*14-h;
      p.box(x-w,v,2*w,y+21-v,c);
      for(let j=-w+2;j<w-2;j+=4)for(let t=v+4;t<v+h+4;t+=5)if(rnd()>.32)p.box(x+j,t,2,2,l);
      roof(p,x,v,w+3,round(w*.48),c,grad(c,l,.4));
      x+=w*2-3;
    }
  }
  if(!water)return;
  for(let j=y;j<H;j++){
    const d=j-y;
    p.box(0,j,W,1,grad(0x422451,0x0b1431,d/43));
    for(let i=0;i<130;i++){
      const x=rnd()*W, col=px.get(p.b,x,y-1-d);
      if(col!==px.NONE)p.box(x,j,round(1+rnd()*(3+d/5)),1,grad(col,0x15103b,rnd()*.58));
    }
  }
}
function lantern(p,x,y,r,c=red,hook=false) {
  const {orb,box,oval,line,poly,shine}=p;
  const v=hook?mint:sun;
  line(x,y+r,x,y+r*2,shade(c,-.24),r>=6?2:1);
  box(x-1,y+r*1.6,3,2,v);
  for(const s of [-1,1])box(x-r*.5,y+r*s-1,r,3,shade(c,-.68));
  oval(x,y,r+1,r,ink);
  orb(x,y,r,r*.94,[shade(c,-.58),c,grad(c,v,.5),v,cream]);
  if(r>=5)for(let i=-.65;i<.7;i+=.42){
    const dx=Math.round(i*r);
    line(x-r*.73,y+dx,x+r*.73,y+dx,grad(c,v,.16));
  }
  if(hook){
    box(x-r/2,y-r,r,2,sun);box(x-r/2,y+r-2,r,2,sun);
    for(const s of [-1,1]){
      const u=x+s*(r+4);
      poly(sun,[u,y],[u+8*s,y-6],[u+6*s,y],[u+8*s,y+6]);
    }
    oval(x,y,6,6,ink); oval(x,y,5,5,mint);oval(x,y,3,3,ink);
    box(x-1,y+r,3,r,sun);
  }
  shine(x,y,r*2.4,hook?mint:0xff8a30,.19);
}
function garland(p,x,y,u,v,sag,n,size) {
  const height=t=>lerp(y,v,t)+sag*4*t*(1-t);
  p.curve(ink,1,[x,y],[(x+u)/2,(y+v)/2+2*sag],[u,v]);
  for(let j=0;j<n;j++){
    const t=(j+.5)/n, q=round(lerp(x,u,t)), r=round(height(t));
    p.line(q,r,q,r+size,ink);
    lantern(p,q,r+size+4,size,j%3===0?0xff9a27:0xea3632);
  }
}
function floats(p,k,n){
  const rnd=rng(451+k);
  for(let i=0;i<n;i++){
    const x=floor(rnd()*W),y=floor(24+rnd()*170),r=rnd()>.85?2:1;
    p.box(x,y,r*2,r*3,0xf47047);p.box(x,y,r*2,r,0xffc167);
    p.box(x,y+r,r*2-1,r,cream);p.shine(x,y,5*r,0xff7133,.33);
  }
}
function bridge(p,start,end,y,base=0xb33928,rail=true) {
  const {box,line,dot,oval}=p;
  if(rail){
    for(let x=start-3;x<end;x+=36){
      box(x,y-13,35,3,shade(base,-.56));box(x,y-13,35,1,shade(base,.32));
      box(x,y-6,35,2,shade(base,-.24));
      box(x,y-21,6,21,ink);box(x+1,y-20,4,20,base);
      box(x+1,y-18,1,15,shade(base,.31));box(x-1,y-21,8,2,sun);
      oval(x+3,y-24,3,3,0x9b4924);oval(x+2,y-25,2,2,sun);
    }
  }
  box(start,y,end-start,70,0x1e122b);
  for(let x=start;x<end;x+=24){
    const w=Math.min(24,end-x), c=shade(base,nz(x,y)*.16);
    box(x,y,w,2,cream); box(x,y+2,w,2,0xec903d);
    box(x+1,y+4,w-1,6,c); box(x+2,y+5,w-2,1,shade(c,.26));
    box(x+1,y+8,w-1,1,shade(c,-.32));
    dot(x+3,y+6,ink);dot(x+w-4,y+6,ink);
    if(w<22)continue;
    box(x,y+11,w,2,0xf8a63e); box(x+1,y+14,w-1,19,shade(base,-.56));
    for(const [r,col] of [[10,ink],[8,0xf5a347],[6,base],[3,sun]]){
      const u=x+12,v=y+23;
      p.poly(col,[u,v-r],[u+r,v],[u,v+r],[u-r,v]);
    }
    line(x+1,y+16,x+1,y+30,0xd66a33);
    box(x,y+34,w,2,base);
    if(x%48===0)lantern(p,x+12,y+46,7);
  }
}
function petals(p,seed,n,col){
  const rnd=rng(seed);
  for(let i=0;i<n;i++){
    const x=floor(rnd()*480),y=floor(rnd()*270);
    p.line(x,y,x+1+i%3,y-i%2,col[i%col.length]);
  }
}
Object.assign(Parade,{brush,picture,paint,sky,hills,town,pagoda,roof,lantern,garland,floats,bridge,petals,
  ink,sun,red,cream,mint,shade,row,grad});
}
