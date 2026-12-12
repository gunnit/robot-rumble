'use strict';
// An extra length of the inside lane beneath the volcano. The exhausts are musical springboards.
const DerbyTunnel = (() => {
  const A=DerbyArt, entrance=5100, length=1140, exit=entrance+length;
  const vents=[entrance+255,entrance+795];
  const terrain=[[entrance,226],[entrance+170,226],[entrance+305,235],[entrance+490,235],
    [entrance+635,220],[entrance+780,220],[entrance+920,230],[exit,226]];
  const floorLayer=M8.memo(()=>{
    const b=M8.px.buf(length,64);
    const shade=M8.P('#29232e','#3d303c','#4d3943','#62464b','#815952','#a07363','#bb937b');
    let seg=1;
    for(let i=0;i<length;i++){
      const wx=entrance+i;
      while(terrain[seg][0]<wx)seg++;
      const [x0,y0]=terrain[seg-1],[x1,y1]=terrain[seg];
      const top=Math.round(y0+(y1-y0)*(wx-x0)/(x1-x0))-214;
      const twist=6*M8.vn(i/64,1,39)+2*Math.sin(i/23);
      for(let y=top;y<b.h;y++){
        const depth=y-top, rock=M8.vn(i/27,y/9,41), seam=(y+twist+4*rock)%10;
        const grain=M8.nz(i>>1,y>>1);
        const tone=depth<2?5+Math.round(grain):seam<1.6?1:clamp(Math.round(2+rock*2+grain*0.9-depth/63),1,5);
        M8.px.put(b,i,y,shade[tone]);
      }
    }
    return M8.px.bake(b);
  });
  const fossilBed=M8.memo(()=>{
    const b=M8.px.buf(356,119), p=M8.P('#42343f','#4f3d48','#5c4750','#684f54','#795c60','#896b69');
    for(let x=0;x<b.w;x++){
      const top=5+M8.vn(x/35,0,19)*14, bot=104+M8.vn(x/32,9,21)*14;
      const bend=8*Math.sin(x/56)+5*M8.vn(x/36,2,59);
      for(let y=Math.ceil(top);y<bot;y++){
        if(x<Math.abs(y-54)*0.32 || x>b.w-12-Math.abs(y-63)*0.22)continue;
        const noise=M8.vn(x/16,y/8,5), vein=(y+bend+3*noise)%12;
        const tone=y<top+2?5:vein<1.5?1:clamp(Math.round(2.1+noise*1.6+M8.nz(x>>1,y>>1)*0.55),2,5);
        M8.px.put(b,x,y,p[tone]);
      }
    }
    return M8.px.bake(b);
  });
  let played=[];
  // BELLOWS (level9_bellows.js) quiets the grate in front of it during its fight and makes it a real lift at HIGH NOTE.
  const hooks={mute:()=>false,lift:()=>false};
  function load() { played=vents.map(()=>-160); }
  function play() {
    const p=G.p;
    if(p.dead || p.x<entrance || p.x>exit) return;
    vents.forEach((v,i)=>{
      if(hooks.mute(i)) return;
      const lift=hooks.lift(i);
      if(Math.abs(p.x-v)>13 || G.time-played[i]<(lift?60:90)) return;
      played[i]=G.time;
      const charging=p.ride && p.ride.charge>0;
      if(!charging && p.y>groundAt(v)-19) {
        p.onGround=false;p.onPlat=null;p.vy=-5.4;
        if(lift) p.steamLift=22;
      }
      const note=i?392:293.66;
      Snd.tone('triangle',note*0.8,note,0.28,0.12);
      Snd.tone('sine',note*1.5,note*2,0.34,0.085,0.08);
    });
  }
  function fossil(x,y) {
    const shadow='#554047',bone='#b69a82',light='#e2c6a0';
    ctx.drawImage(fossilBed(),x-22,y-67);
    const limb=(joints)=>{
      for(let i=1;i<joints.length;i++){
        const [ax,ay]=joints[i-1],[bx,by]=joints[i];
        A.line(x+ax,y+ay,x+bx,y+by,6,shadow);
        A.line(x+ax,y+ay-1,x+bx,y+by-1,3,bone);
        R(x+bx-2,y+by-3,4,2,light);
      }
    };
    limb([[105,-24],[98,-9],[89,13],[104,31],[95,34]]);
    limb([[126,-24],[122,-5],[130,11],[120,30],[133,31]]);
    limb([[189,-20],[183,-8],[188,8],[182,17],[191,17]]);
    // The railway cut exposes a long, curved spine ending in a duck-billed skull.
    for(let i=0;i<25;i++){
      const px=x+i*11,py=y-Math.sin(i/24*Math.PI)*29-(i>17?(i-17)*3:0);
      const size=i<8?3+i/2:6;
      A.line(px,py,px+12,py-1,4,shadow);
      A.shape([[px-size,py-1],[px-2,py-size],[px+3,py-size-2],[px+size,py+1],[px+1,py+size]],bone);
      A.line(px-size+1,py-1,px-1,py-size+1,2,light);
      if(i>=8 && i<18){
        const depth=14+Math.sin((i-8)/10*Math.PI)*25;
        const curve=Math.sin((i-8)/9*Math.PI)*6;
        A.line(px,py+4,px+3+curve,py+depth*0.48,4,bone);
        A.line(px+3+curve,py+depth*0.48,px+2+curve,py+depth*0.73,3,bone);
        A.line(px+2+curve,py+depth*0.73,px,py+depth,2,light);
      }
    }
    const sx=x+267,sy=y-32;
    A.shape([[sx-9,sy],[sx-4,sy-19],[sx+8,sy-25],[sx+23,sy-20],[sx+27,sy-11],[sx+51,sy-5],
      [sx+54,sy+3],[sx+33,sy+8],[sx+1,sy+4]],shadow);
    A.shape([[sx-6,sy-1],[sx-1,sy-17],[sx+9,sy-22],[sx+20,sy-18],[sx+25,sy-8],[sx+49,sy-3],
      [sx+50,sy+1],[sx+31,sy+4],[sx+2,sy+1]],bone);
    A.disk(sx+9,sy-12,5,'#564754');R(sx+39,sy-2,4,2,shadow);
    A.shape([[sx+17,sy-6],[sx+21,sy-11],[sx+27,sy-5],[sx+25,sy-2]],shadow);
    for(let j=0;j<5;j++) R(sx+17+j*5,sy+3,2,3,light);
    A.line(sx+12,sy+9,sx+45,sy+8,3,light);
  }
  function backdrop(cx) {
    const art=CavePaintings6.get(1);
    const sx=Math.round(clamp((cx-entrance+W)/(length+W),0,1)*(art.width-W-20));
    ctx.drawImage(art,sx,0,W+20,H+12,-10,-6,W+20,H+12);
    R(-10,-10,W+20,H+20,'rgba(28,24,44,0.27)');
    ctx.save();ctx.translate(-cx,0);
    const start=Math.max(0,Math.floor((cx-entrance-85)/38)),end=Math.min(32,Math.ceil((cx+W-entrance+50)/38));
    for(let i=start;i<=end;i++){
      const x=entrance+i*38, h=hsh(i+85), roof=3+h*h*34;
      A.shape([[x-16,-8],[x+43,-8],[x+28,roof-7],[x+13,roof],[x+5,roof+9]],'#30273c');
      A.line(x+5,roof+7,x+12,roof-4,2,'#6e536a');
    }
    if(cx<entrance+813 && cx+W>entrance+419) fossil(entrance+445,130);
    ctx.drawImage(floorLayer(),entrance,214);
    for(const x of [entrance+7,exit-10]){
      if(x<cx-15||x>cx+W+15)continue;
      RO(x-7,-10,14,H+20,'#493b45');R(x-4,-10,3,H+20,'#9b795f');
      for(let y=8;y<H;y+=26)R(x-5,y,10,3,'#211f30');
    }
    ctx.restore();
  }
  function whistles(cx) {
    vents.forEach((x,i)=>{
      if(x<cx-90||x>cx+W+45)return;
      const y=groundAt(x), age=G.time-played[i], sounding=age>=0&&age<44;
      // The bank of organ pipes and its bubbling grate identify a playable instrument.
      const brass=['#a66b3c','#e4ad61','#ffe3a2'];
      for(let j=0;j<3;j++){
        const px=x-31+j*9, h=22+j*11+(i?6:0);
        RO(px,y-h,8,h,brass[0]);R(px+2,y-h+1,2,h-2,brass[1]);
        RO(px-1,y-h-3,10,5,A.ink);R(px,y-h-3,8,2,brass[2]);
      }
      RO(x-15,y-4,31,5,A.wood);for(let dx=-11;dx<=11;dx+=5)R(x+dx,y-4,2,3,A.brass);
      for(let k=0;k<4;k++){
        const f=(G.time+k*10)%38, rise=f*(sounding?1.13:0.36);
        ctx.globalAlpha=(1-f/38)*0.55;
        A.disk(x+Math.sin((f+k*9)/9)*5,y-6-rise,2+f*0.095,'#cfede5');
      }
      ctx.globalAlpha=1;
      if(sounding){
        const mx=x+13+age*0.18,my=y-29-age*0.68;
        A.disk(mx,my,3,A.brass);R(mx+2,my-10,2,10,A.brass);R(mx+3,my-10,5,2,A.brass);
      }
    });
  }
  return {entrance,length,exit,terrain,load,play,backdrop,whistles,hooks};
})();
