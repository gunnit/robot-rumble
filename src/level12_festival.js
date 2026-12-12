'use strict';
{
// Art shared by the six booths and their interiors. All outlines, brass filigree,
// tile courses and miniature characters are painted at the game's native resolution.
const {ink,cream,red,sun,mint,pearl,gold,jade,ruby,steel,grad,shade,roof,picture,gear,drum,garland,jewel,lantern}=Parade;
const {sprite,s:S}=L12,{blit,blitF}=M8.px;
const {floor,round,abs,sin,cos,PI}=Math;
const art=(id,w,h,x,y,paint,edge=true)=>sprite('fest'+id,()=>picture(w,h,x,y,paint,edge));
const coin=()=>art('coin',42,44,21,22,p=>Parade.chime(p,0,0));
const wick=()=>sprite('wick',Parade.wick);
function zoom(img,x,y,k){
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(k,k);blit(img,0,0);ctx.restore();
}
L12.drawCoin=(x,y,k=1)=>zoom(coin(),x,y,k);
const cat=()=>art('cat',38,41,19,37,p=>{
  for(const s of [-1,1]){
    p.poly(0xfca536,[s*13,-34],[s*3,-28],[s*12,-21]);
    p.poly(red,[s*11,-31],[s*7,-27],[s*11,-23]);
  }
  p.orb(0,-10,11,11,gold);p.orb(0,-21,13,9,pearl);
  p.orb(12,-16,4,8,gold);p.orb(13,-22,4,4,pearl);
  for(const s of [-1,1]){
    p.curve(ink,2,[s*8,-20],[s*6,-25],[s*3,-21]);
    p.oval(8*s,-18,2,1,red);p.orb(6*s,-2,5,3,pearl);
  }
  p.box(-1,-19,3,2,ink);p.box(-8,-13,17,3,red);jewel(p,0,-9,4,sun);
});
const bun=()=>art('bun',32,28,16,14,p=>{
  p.orb(0,1,13,10,pearl);
  for(let i=-1;i<=1;i++)p.curve(0xc87350,1,[i*7,-4],[i*5,-8],[0,-9]);
  for(const s of [-1,1]){p.oval(5*s,1,1.3,2,ink);p.oval(8*s,4,2,1,red);}
  p.curve(ink,1,[-2,4],[0,7],[2,4]);
});
const chick=()=>art('chick',34,32,17,16,p=>{
  p.orb(0,1,11,12,gold);p.orb(-3,4,8,7,pearl);
  p.poly(red,[-11,-2],[-16,1],[-9,2]);p.oval(-6,-3,2,2,ink);
  p.oval(7,3,5,4,0xe06b21);p.line(1,-10,6,-13,sun,2);
  p.dot(-6,-4,cream);p.line(-4,13,3,13,red,2);
});
const letter=()=>art('post',34,30,17,15,p=>{
  p.box(-13,-9,26,19,0xf6a947);p.box(-12,-8,24,16,0xffdb94);
  p.poly(cream,[-12,-8],[12,-8],[0,2]);
  for(const s of [-1,1])p.line(s*12,-8,0,2,0xa34b38);
  jewel(p,0,1,4,red);
});
const pearlBall=()=>art('pearl',30,30,15,15,p=>{
  p.orb(0,0,11,11,gold);p.orb(0,0,9,9,[0xf69eff,0x68b3ff,0xa2f9ef,0xfefdfa]);p.spark(-5,-6,3,0xffffff);
});
const cloud=()=>art('storm',65,55,33,22,p=>{
  for(const [x,y,a] of [[-13,1,14],[1,-6,16],[15,1,11],[0,4,14]])p.orb(x,y,a,a*.83,steel);
  for(const s of [-1,1])p.line(s*9,-3,s*3,0,red,3);
  p.poly(sun,[0,8],[-7,21],[0,20],[-2,29],[9,14],[4,15],[8,8]);
});
const puffer=()=>art('puffer',50,50,25,25,p=>{
  for(let i=0;i<12;i++){
    const a=PI*i/6,u=cos(a),v=sin(a);
    p.poly(sun,[12*u-4*v,12*v+4*u],[22*u,22*v],[12*u+4*v,12*v-4*u]);
  }
  p.orb(0,0,16,16,ruby);p.orb(0,1,14,9,steel);
  p.line(-10,-5,-3,0,red,3);p.line(10,-5,3,0,red,3);p.box(-4,6,9,2,cream);
});
const kite=()=>art('bird',97,65,48,36,p=>{
  p.poly(0xdb5149,[-40,-23],[-22,6],[-7,5],[-10,22],[22,3],[35,-3],[38,-14],[20,-9],[6,-8]);
  p.poly(cream,[-40,-23],[-16,-1],[19,4],[0,-3]);
  p.poly(0xffcb71,[-32,-11],[-12,8],[14,2],[-14,-3]);
  p.poly(cream,[-13,0],[12,3],[-10,22]);p.poly(sun,[32,-10],[46,-7],[34,-4]);
  p.line(8,0,36,-13,cream,3);p.oval(32,-9,2,2,ink);jewel(p,1,0,4,red);
});
const instrument=()=>art('drum',76,76,38,38,p=>drum(p,0,0,32));
const gearPic=()=>art('gear',70,70,35,35,p=>gear(p,0,0,29));
const signs=[pearlBall,bun,instrument,letter,gearPic,chick];
const theme=[0x087d92,0xba3441,0xad376e,0x255e95,0xb35824,0x317869];
const hue=['#68ffef','#ff9156','#ffc272','#96dfff','#ffd44a','#9effb0'];
function dial(p,x,y,r){
  for(const [size,c] of [[r,0x281834],[r-2,0xb56945],[r-4,0x532747],[r-12,0xcf854c],[r-14,0x26193a]])p.oval(x,y,size,size,c);
  for(let j=0;j<60;j++){
    const a=j*PI/30;
    p.line(x+(r-6)*cos(a),y+(r-6)*sin(a),x+(r-6-(j%5?2:6))*cos(a),y+(r-6-(j%5?2:6))*sin(a),j%5?0x9c5863:0xffc35e,2);
  }
  for(let i=0;i<8;i++){
    const u=cos(i*PI/4),v=sin(i*PI/4);
    p.line(x,y,x+u*(r-14),y+v*(r-14),0x6a3851,4);
    p.oval(x+u*(r-23),y+v*(r-23),3,3,0xcc7445);
  }
  jewel(p,x,y,8,sun);
}
function wall(id){
  return art('wall'+id,480,270,0,0,p=>{
    const {box,orb,oval,line,poly}=p,rnd=M8.rng(40+id);
    if(id===0){
      for(let y=0;y<270;y++)box(0,y,480,1,Parade.row([0x69f5d6,0x117d96,0x163573,0x241744],y/226));
      for(let i=0;i<14;i++){
        const x=rnd()*580;
        poly(0x398dab,[x,30],[x+5+rnd()*14,30],[x-75,112+rnd()*19]);
      }
      for(let i=0;i<13;i++){
        const x=i*45+6;
        box(x,129,15,116,0x173367);p.arc(0x173367,6,6,[x,144],[x+24,102],[x+52,141]);
      }
      for(let i=0;i<58;i++){
        const x=rnd()*500-10,y=216+rnd()*40,h=15+rnd()*64;
        orb(x,y,24,13,jade.slice(0,3));
        p.arc(i%3?0x077174:0x544497,4,1,[x,y],[x-18,y-h*.6],[x+9,y-h*.7],[x+1,y-h]);
        if(i%4===0){
          p.arc(0xeb4773,3,1,[x+3,y],[x-15,y-21],[x-16,y-46]);
          for(let j=0;j<3;j++)p.arc(0xff7357,2,.8,[x-10,y-12-j*6],[x+7-j*12,y-19-j*6],[x+4-j*12,y-31-j*7]);
        }
      }
      return;
    }
    if(id===3){
      Parade.sky(p,2,381,69,32);Parade.hills(p,2,172,78,0x363466);Parade.town(p,2,231,69);
      Parade.pagoda(p,102,241,26,5,0x593163,0xf19a69);return;
    }
    if(id===4||id===5){
      for(let y=0;y<270;y++)box(0,y,480,1,Parade.row([0x17122b,0x51203a,0xc44a32],y/253));
      if(id===4){
        for(let x=0;x<480;x+=21){
          box(x,0,3,265,0x1e112c);box(x+2,0,1,265,0x933f3c);
          for(let y=36;y<=240;y+=22)box(x+6,y,10,3,0x753041);
        }
        dial(p,240,129,108);
      }else{
        dial(p,241,144,106);dial(p,0,117,69);dial(p,477,117,69);
        for(let i=0;i<3;i++)gear(p,188+i*51,149,18);
      }
      for(let x=0;x<480;x+=8)box(x,225-rnd()*8,8,20,iColor(x));
      function iColor(x){return grad(0xe7331d,sun,.5+.48*sin(x*.31));}
    }else{
      const tea=id===1;
      box(0,0,W,H,tea?0x54243a:0x271739);
      for(let x=7;x<480;x+=58){
        box(x,50,53,168,tea?0xc15738:0x773765);
        for(let v=58;v<204;v+=13)for(let u=x+4;u<x+49;u+=10)box(u,v,8,10,grad(tea?0xffbe66:0xe98e83,0x863347,.35+v*.002));
        box(x-6,32,8,198,0x381331);
      }
      for(let j=0;j<2;j++){
        const x=tea?111+252*j:240;
        oval(x,130,74,74,ink);oval(x,130,70,70,0xf6964c);
        oval(x,130,67,67,(a,b)=>grad(0x382365,0xfc9061,(b-57)/132));
        oval(x+24,110,24,24,0xffdea1);Parade.pagoda(p,x-7,203,21,4,0x412148,0xffb05b);
      }
      for(let x=0;x<480;x+=48){
        box(x,192,47,38,0x581b30);box(x+4,197,38,24,0x9c392d);box(x+19,200,9,3,sun);
      }
      if(tea)for(let x=0;x<480;x+=38){
        for(let j=0;j<3;j++){orb(x,188-5*j,16,5,gold.slice(0,4));box(x-14,188-5*j,29,2,0xbb542b);}
        for(let i=-1;i<=1;i++)orb(x+i*8,176,6,4,pearl);
      }
      garland(p,0,28,480,28,25,17,6);
    }
    for(const x of [10,469]){
      box(x-9,24,18,202,ink);box(x-7,24,14,200,0x972730);box(x-5,24,4,200,0xf67239);
      for(let i=0;i<5;i++){box(x-10,42+41*i,20,7,sun);box(x-10,45+41*i,20,3,0xb25231);}
      lantern(p,x+(x<40?18:-18),63,12);
    }
    Parade.bridge(p,0,480,226,0x92253a,false);
  },false);
}
function swirl(img,x,y,a,k=1){
  ctx.save();ctx.translate(round(x),round(y));ctx.rotate(a);ctx.scale(k,k);blit(img,0,0);ctx.restore();
}
function shine(x,y,t,col='#ffda65'){
  const r=round(4+sin(t*.11)*2);
  R(x-r,y,r*2+1,1,col);R(x,y-r,1,2*r+1,col);R(x,y,1,1,'#ffffff');
}
function smoke(x,y,t){
  for(let i=0;i<6;i++){
    const f=(t+12*i)%72;
    R(round(x+5*sin(f*.11+i)+i*2-6),round(y-f*.55),2+floor(f/13),2,'rgba(255,244,218,.65)');
  }
}
function flightRoom(r){
  const high=r.id===3,t=r.t;
  for(let i=0;i<32;i++){
    const x=round((i*177+20000-t*(high?1.8:.69))%530+530)%530-25;
    const y=round((i*61+220-t*(high?0:.38))%192+192)%192+39;
    if(high)R(x,y,20+i%32,1,'rgba(255,250,232,.5)');
    else {R(x,y,3,4,'#47a3c4');R(x,y,2,1,'#cef7e4');}
  }
  if(!high)for(let i=0;i<7;i++){
    const x=(t*.63+i*77)%560-38,y=107+round(19*sin(t*.022+i*.3));
    zoom(wick(),x,y,.45);
  }
  for(const a of r.items){
    if(a.gone||a.x>519)continue;
    const x=round(a.x),y=round(a.y+sin(r.t*.044+a.i)*8);
    if(a.storm)blit(high?cloud():puffer(),x,y);
    else {M8.glow(x,y,32,'#ffb945',.55);blit(high?letter():pearlBall(),x,y);shine(x+13,y-12,t);}
  }
  const x=round(r.x),y=round(r.y);
  for(let i=0;i<10;i++)R(x-28-i*5,y+round(sin(i*.6+t*.1)*5),3,2,'#b1ffed');
  if(high){
    drawHero(HEROES[G.hero],x,y-3,1,{pose:'crouch',aim:'fwd',t});
    swirl(kite(),x,y,r.vy*.064);
  }else zoom(wick(),x+5,y,1.6);
}
function climbRoom(r){
  const t=r.t,g=r.id===5;
  for(const a of r.steps.slice(1)){
    const x=round(a.x),y=round(a.y),w=round(a.w/2);
    if(g)swirl(gearPic(),x,y+16,(a.i%2?1:-1)*t*.024,.57);
    else {R(x-w+5,y+4,2,10,'#ffa143');R(x+w-4,y+4,2,10,'#ffa143');}
    RO(x-w,y,w*2,9,g?'#326880':'#a5402a');R(x-w,y,w*2,2,'#fff2bd');
    for(let i=0;i<6;i++)R(x-w+4+i*floor(w/3),y+4,7,3,g?'#55e4d7':'#ffc658');
    if(a.prize){
      const v=y-18+round(sin(t*.088+a.i)*2);
      M8.glow(x,v,26,'#ffba3c',.48);
      blit(g?chick():bun(),x,v);shine(x+14,v-7,t);
    }
  }
  const phase=t%240;
  if(g){
    if(phase<45)L12.warn(448,122);
    else if(phase<220){const bird=sprite('kite',()=>Parade.bot('kite'));blit(bird,round(r.hazard.x),122);}
  }else{
    if(phase<45)L12.warn(268,142);
    if(phase<103)for(let i=0;i<5;i++)smoke(247+i*10,159,t+i*5);
    if(phase>=45&&phase<103)for(let i=0;i<22;i++)R(251+i*2,116+(i*7+t)%52,3,18,'rgba(255,244,200,.55)');
  }
  drawHero(HEROES[G.hero],r.x,r.y,r.face,{pose:r.land==null?'jump':r.vx?'run':'idle',t,aim:'fwd'});
}
function echoRoom(r){
  const t=r.t;
  for(let i=0;i<4;i++){
    const x=84+104*i,y=159;
    const on=r.lit===i;
    if(on)M8.glow(x,y,71,'#ffe55a',.65);
    zoom(instrument(),x,y,on?1.19:1);
    RO(x-25,y-6,51,13,on?'#fa6540':'#291439');
    text(['LEFT','UP','RIGHT','DOWN'][i],x,y-3,'#fff6c1',1,'center');
    if(on)blit(wick(),x,y-54);
  }
  for(let i=0;i<r.len;i++){
    const x=240+(i-(r.len-1)/2)*61;
    RO(x-28,67,56,17,'#171332');
    const lit=i<r.at||r.show>0&&i*40<r.show-24;
    text(lit||!r.show&&i===r.at&&r.t>600?['LEFT','UP','RIGHT','DOWN'][r.seq[i]]:'?',x,72,lit?'#70ffdd':'#fff4c6',1,'center');
  }
  drawHero(HEROES[G.hero],240,226,1,{pose:'idle',t,aim:'up'});
}
function forgeRoom(r){
  const y=179;
  swirl(gearPic(),42,y,r.t*.013,.77);M8.glow(42,y,35,'#ffd458',.65);
  drawStar(437,81,18,'#ffba36');M8.glow(437,81,38,'#ffbf35',.4);
  for(let i=1;i<r.beam.length;i++){
    const [x,y]=r.beam[i-1],[u,v]=r.beam[i];
    for(const [s,c] of [[4,'#a43120'],[2,'#ffa12f'],[1,'#fff7b2']]){
      R(Math.min(x,u)-s,Math.min(y,v)-s,abs(x-u)+2*s,abs(y-v)+2*s,c);
    }
  }
  for(const [i,m] of r.mirrors.entries()){
    if(r.at===i){
      M8.glow(m.x,m.y,57,'#7beeff',.59);
      for(const s of [-1,1])for(const u of [-1,1]){
        R(m.x-1+s*24,m.y-6+u*19,3,12,'#66ffeb');
        R(m.x-5+s*20,m.y-1+u*24,11,3,'#66ffeb');
      }
    }
    swirl(gearPic(),m.x,m.y,r.t*.01,.61);
    for(let j=-14;j<=14;j++){
      const x=m.x+j,y=m.y+(m.slash?-j:j);
      R(x-2,y-2,5,6,'#54bfff');R(x-1,y-2,3,3,'#ffffff');
    }
  }
  const end=r.beam.at(-1);shine(...end,r.t);
}
L12.paintRoom=r=>{
  blit(wall(r.id),0,0);
  [flightRoom,climbRoom,echoRoom,flightRoom,forgeRoom,climbRoom][r.id](r);
};

// A walkable festival. Gold edges always mean the player can land on the surface.
function ledge(pl){
  const w=pl.w,silk=pl.type==='silk',tile=pl.type==='tile';
  const img=art(pl.type+w,w+16,46,8,2,p=>{
    if(silk){
      for(let x=0;x<w;x++){
        const c=floor(x/10)%2?0xa02639:0xff9a43;
        p.box(x,0,1,13,shade(c,-(x%10)*.029));p.box(x,5,1,1,cream);
      }
      for(let x=5;x<w-3;x+=10){
        p.oval(x,13,5,3,x%20===5?0xf08b37:0xb11b35);p.dot(x,13,cream);
      }
      for(const x of [4,w-4]){p.box(x,14,1,8,red);lantern(p,x,23,4);}
    }else if(tile){
      p.box(5,9,w-10,15,0x55214b);
      for(let x=8;x<w-11;x+=10){
        p.box(x,15,7,5,0xe36138);p.box(x+1,15,2,5,0xffd26c);
      }
      for(let i=0;i<2;i++)roof(p,w/2,15-i*5,w/2+2-i*3,8,0x173459,0x62a59f,true);
      for(const x of [6,w-6])lantern(p,x,18,5);
    }else{
      for(let x=8;x<w-4;x+=12)p.orb(x,7,10,7,[0x614077,0xc17bb2,0xfdd8b8,0xfff0cc]);
      p.box(0,0,w,6,0x932b45);
      for(let x=4;x<w-6;x+=8)p.box(x,3,4,2,0xe99537);
      for(const x of [7,w-7])jewel(p,x,6,4,sun);
    }
    p.box(0,0,w,3,sun);p.box(0,0,w,1,cream);
  });
  blit(img,pl.x,pl.y);
}
function porch(o){
  const {id,x}=o,y=round(groundAt(x)),c=theme[id],done=G.freed.has(id);
  const img=art('door'+id,154,158,77,151,p=>{
    // Recessed circular entrance, windows and lacquered twin roof.
    for(const s of [-1,1]){
      p.box(44*s-7,-87,15,87,0x4c193d);p.box(44*s-4,-80,9,80,c);
      p.box(44*s-3,-82,2,78,shade(c,.42));
      for(let j=0;j<4;j++)p.box(44*s-7,-7-j*23,15,4,0xe59738);
    }
    for(const [w,col] of [[43,ink],[41,0xdc8337],[39,cream],[37,c],[32,ink]])p.oval(0,-38,w,w,col);
    p.box(-29,-36,58,36,ink);
    for(let i=0;i<15;i++){
      const a=i*PI/14;
      p.oval(round(35*cos(a)),round(-38-35*sin(a)),1.6,1.6,sun);
    }
    for(let u=-27;u<28;u+=6)p.box(u,-30,3,29,shade(c,-.72));
    p.box(-35,-5,70,5,shade(c,-.25));p.box(-30,-6,60,1,cream);
    p.box(-55,-86,110,15,c);
    for(let i=0;i<2;i++)roof(p,0,-88-12*i,65-14*i,19,shade(c,-.53),sun,true);
    for(const s of [-1,1]){
      lantern(p,s*59,-64,9,id%2?0xef5539:0xfe9b36);
      p.box(s*36-1,-79,2,12,sun);
      p.oval(s*36,-75,3,3,red);
    }
    p.oval(0,-109,21,21,ink);p.oval(0,-109,19,19,sun);p.oval(0,-109,17,17,shade(c,-.72));
    jewel(p,0,-131,5,sun);
  });
  blit(img,x,y);
  zoom(signs[id](),x,y-109,(id===2||id===4) ? .42 : .92);
  RO(x-40,y-89,81,14,'#140f27');R(x-39,y-89,79,1,hue[id]);
  text(o.name,x,y-85,done?'#71ffd5':'#fff4c2',1,'center');
  if(done){
    drawStar(x,y-48,14,'#77fedd');text('DONE',x,y-28,'#75ffda',1,'center');
  }else{
    const v=y-46+round(2*sin(G.time*.073));
    M8.glow(x,v,32,'#ffb537',.37);L12.drawCoin(x,v,.83);shine(x+15,v-11,G.time);
    if(abs(x-G.p.x)<101&&abs(x-G.p.x)>20){
      RO(x-22,y-25,45,13,abs(x-G.p.x)<38?'#168474':'#53213e');
      text('ENTER',x,y-22,'#fffada',1,'center');
    }
  }
}
function gate(d){
  const x=d.gate,y=round(groundAt(x)),open=L12.open(d);
  blit(art('gate'+d.i,120,207,60,204,p=>{
    for(const s of [-1,1]){
      p.box(28*s-7,-134,14,134,0x7d1b3c);p.box(28*s-4,-129,5,129,red);
      for(let i=0;i<7;i++){
        p.box(28*s-8,-10-i*20,16,5,0xe09b50);p.box(28*s-7,-7-i*20,14,2,0x7d2838);
      }
      lantern(p,44*s,-118,7);
    }
    p.box(-37,-139,74,16,0x96253e);
    for(let i=0;i<2;i++)roof(p,0,-137-i*12,56-i*11,18,theme[d.i*2],sun,true);
    jewel(p,0,-170,7,sun);
  }),x,y);
  if(!open){
    for(let i=-2;i<=2;i++){RO(x+i*8-2,y-123,5,122,'#852a37');R(x+i*8-2,y-120,1,120,'#ff9b54');}
    for(let j=0;j<4;j++)RO(x-21,y-20-j*28,42,6,'#ce7639');
    L12.drawCoin(x,y-56);
  }
  RO(x-39,y-139,79,16,'#221432');
  text(open?'GATE OPEN':'NEED 1 NOTE',x,y-134,open?'#73fcd4':'#ffce61',1,'center');
}
function vendor(k,x,y){
  blit(art('cart'+k,132,107,66,100,p=>{
    const c=[0xaf2439,0x1b636b,0x543368,0xbd5036][k];
    p.box(-46,-64,92,58,shade(c,-.69));p.box(-42,-53,84,38,shade(c,-.45));
    for(let u=-43;u<=42;u+=84){
      p.box(u,-64,4,60,0xbd472b);p.box(u+1,-62,1,59,sun);lantern(p,u,-51,7);
    }
    p.box(-50,-18,100,12,c);p.box(-50,-19,100,2,sun);
    roof(p,0,-64,58,19,0x293652,0xf0af42,true);
    for(let i=0;i<7;i++){
      const u=-35+11*i;
      p.box(u,-62,10,11,c);p.oval(u+5,-52,5,3,c);p.box(u+3,-59,4,4,sun);
    }
    for(const s of [-1,1]){
      gear(p,34*s,-7,7);
      if(k===0||k===3){
        p.orb(24*s,-23,10,6,pearl);p.oval(24*s,-26,10,3,red);
        for(let i=-1;i<=1;i++)p.line(24*s+i*3,-23,25*s+i*3,-29,sun,2);
        p.line(24*s,-26,24*s+5,-37,cream);
      }else if(k===1){
        for(let j=0;j<2;j++)lantern(p,(17+13*j)*s,-36,6,j?red:sun);
      }else{
        p.orb(26*s,-32,9,9,pearl);
        for(let j=-1;j<2;j+=2)p.oval(26*s+j*4,-32,3,3,ink);
        p.poly(red,[26*s-4,-27],[26*s+4,-27],[26*s,-23]);
      }
    }
  }),x,y);
  const wave=abs(x-G.p.x)<110||G.freed.size>0;
  zoom(k%2?chick():cat(),x,y-19+(wave?round(sin(G.time*.13)*2):3),k%2?1:.76);
  if(k===0||k===3)for(const s of [-1,1])smoke(x+s*24,y-31,G.time+14*s);
}
function festival(cx){
  for(const [i,x] of [51,561,936,1320].entries())if(abs(x-cx-240)<312)vendor(i,x,218);
  for(const d of L12.districts){
    if(d.left>cx+590||d.gate<cx-117)continue;
    for(const o of d.doors)if(abs(o.x-cx-240)<320)porch(o);
    if(abs(d.gate-cx-240)<300)gate(d);
    if(abs(d.cat-cx-240)<278&&!S.cats.has(d.i)){
      const y=L12.level.plats.find(a=>a.x===d.cat-22).y;
      blit(cat(),d.cat,y-1);
      M8.glow(d.cat,y-19,28,'#ffdb68',.24);
      shine(d.cat-17,y-30,G.time);shine(d.cat+17,y-22,G.time+24);
    }
  }
}
function guidance(){
  const d=L12.district();
  if(!d)return '';
  if(S.near)return 'PRESS ENTER FOR '+S.near.name+'   /   '+['SWIM','JUMP','REPEAT THE TUNE','FLY','TURN MIRRORS','CLIMB'][S.near.id];
  if(S.block)return 'GO LEFT!  WIN A NOTE AT EITHER DOOR.';
  if(S.tt>0||L12.complete(d))return '';
  const pending=d.doors.filter(o=>!G.freed.has(o.id));
  const way=o=>o.x<G.p.x?'< '+o.name:o.name+' >';
  if(L12.open(d))return way(pending[0])+'   /   BOSS AHEAD >';
  return pending.map(way).join('     OR     ');
}
function arena(k){
  if(k===3){
    for(const s of [-1,1]){
      const x=s>0?442:41;
      for(let j=0;j<118;j++){
        const dx=round((S.wind?-j*.55:0)+sin(j*.075-G.time*.068)*j*.076);
        R(x+dx-12,31+j,24,1,'#461d58');R(x+dx-10,31+j,20,1,'#9960a3');
        R(x+dx-8,31+j,16,1,'#7b245f');
        const w=abs(j%32-16);
        if(w<6)R(x+dx-6+w,j+31,13-2*w,1,'#ffca73');
      }
    }
  }
  if(k===5){
    blit(art('moon',291,286,145,143,p=>{
      for(let i=0;i<140;i++){
        const a=i*PI/70,u=cos(a),v=sin(a);
        p.line(109*u,109*v,136*u,136*v,0x261432,8);
      }
      for(let i=0;i<88;i++){
        const a=i*PI/44,u=cos(a),v=sin(a);
        p.line(111*u,111*v,134*u,134*v,i%2?0x802340:0x9f3543,8);
        p.oval(113*u,113*v,3,3,0xf4ac54);p.oval(133*u,133*v,3,3,0xf4ac54);
        if(i%4===0)jewel(p,123*u,123*v,4,red);
      }
    }),154,173);
    const b=G.enemies.find(e=>e.type==='brassjaw');
    if(b&&!b.dying)for(let i=b.act;i<3;i++){
      for(let j=0;j<9;j++){
        const x=round(250+i*17+j*4+sin(j*.32+G.time*.05)*2),y=51+9*j;
        RO(x-(j%2?3:1),y,j%2?7:4,9,'#716783');
        if(j%2)R(x-1,y+2,3,5,'#211943');
      }
    }
  }
}
function curtain(t){
  // The two freed performers make good on their promise to join the band.
  if(t>18){
    const y=round(226+Math.max(0,69-t));
    zoom(sprite('boompaw',()=>Parade.boompaw(false)),29,y,.34);
    zoom(sprite('fanfare',Parade.fanfare),446,y,.36+.025*sin(t*.12));
  }
  if(G.freed.size===6){
    for(let i=0;i<6;i++)zoom(signs[i](),153+35*i,221+round(4*sin(i+t*.1)),(i===2||i===4) ? .35 : .76);
    for(let i=0;i<27;i++)shine((i*179+round(8*sin(t*.02+i)))%478,48+(i*91+floor(t*.56))%135,t+8*i);
  }
}
// The pause screen is a route map. Wick sits at the hero's actual position in the district.
L12.level.drawPause=()=>{
  const col='#ffda72',sea='#72ffdc',pale='#fff4d5';
  R(14,9,452,252,'#0e0e25');R(14,9,452,2,col);R(14,259,452,2,col);
  text('PARADE MAP',27,19,col,2);
  text('PAUSED',451,19,sea,1,'right');
  text(G.freed.size+'/6 NOTES',451,31,pale,1,'right');
  text('WIN ONE NOTE TO OPEN A GATE. GET BOTH FOR EXTRA POWER.',27,42,pale);
  const icons=[['boompaw',Parade.boompaw],['fanfare',Parade.fanfare],['brassjaw',Parade.head]];
  for(const d of L12.districts){
    const y=55+52*d.i,active=floor(G.section/2)===d.i,cleared=G.locks[d.i].done;
    R(22,y,436,50,active?'#313156':'#1b1937');
    if(active)R(22,y,3,50,col);
    const line=active?'#dd9b52':'#655277';
    text(['MARKET','ROOFS','DRAGON'][d.i],32,y+11,active?col:pale);
    text(cleared?'CLEAR':active?'HERE':'AHEAD',32,y+29,cleared?sea:active?col:'#b3a5cc');
    for(let x=85;x<373;x+=6)R(x,y+24,4,2,line);
    for(const o of d.doors){
      const x=o.id%2?289:131;
      const done=G.freed.has(o.id);
      RO(x-6,y+19,13,13,done?'#15ae9d':'#3e2e59');
      zoom(signs[o.id](),x,y+24,[2,4].includes(o.id) ? .35 : .78);
      text(o.name,x,y+38,done?sea:pale,1,'center');
      if(done)drawStar(x+17,y+20,7,col);
    }
    zoom(cat(),204,y+34,.6);
    text(S.cats.has(d.i)?'SHIELD':'ROOFTOP',204,y+38,S.cats.has(d.i)?sea:'#ceb8dc',1,'center');
    const [id,build]=icons[d.i];
    zoom(sprite(id,build),403,y+(d.i===2?18:35),d.i===2 ? .22 : .21);
    text(id,404,y+38,cleared?sea:pale,1,'center');
    if(active){
      const u=S.room?(S.room.id%2?289:131):G.section%2?360:round(85+260*clamp((G.p.x-d.left)/(d.gate-d.left),0,1));
      zoom(wick(),u,y+9,.66);
    }
  }
  text('ENTER AT A DOOR    Z JUMP OR SWING    X FIRE    C GRENADE',240,214,pale,1,'center');
  text('P RESUME      M MUSIC '+(Music.on?'ON':'OFF')+'      Q QUIT',240,238,sea,1,'center');
};
Object.assign(L12,{festival,ledge,guidance,arena,curtain,cat});
}
