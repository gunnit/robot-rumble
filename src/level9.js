'use strict';
// Mission 9 follows the closed Oggle case. The racecourse runs on clockwork.
const Derby = (() => {
  const A=DerbyArt, tunnel=DerbyTunnel, extra=tunnel.length;
  // TOPS waits at Fern Fork (JOIN) and carries the hero for most of the race; the rails lift and the chase starts at SADDLE.
  const SWITCH=[400,1830], PUNCH=3300, JOIN=1700, SADDLE=3785, NET=5410+extra, SEAM=5480+extra, PHOTO=6350+extra, END=PHOTO+W;
  const GATES=SWITCH.map(at=>at+345);
  // BELLOWS's lock in the Whistle Works (level9_bellows.js); the egg cart waits behind a steam valve past the exit.
  const ORGAN_AT=tunnel.entrance+660, VALVE=tunnel.exit+60;
  const hurdles=[4140,4520,tunnel.entrance+485,5200+extra];
  const EGG_AT=PHOTO+236, TAPE=PHOTO+369, HATCH_FRAME=74;
  const babyX=()=>EGG_AT+clamp((s.hatch-HATCH_FRAME)*1.22,0,158);
  const grandstands=[880,2320,5580+extra];
  const rosettes=grandstands.map(x=>({x:x+118,y:L8.groundAt(x>=SEAM?x-4000-extra:x)-70}));
  const benches=grandstands.flatMap((x,i)=>[ {x,y:rosettes[i].y+44,w:66}, {x:x+76,y:rosettes[i].y+19,w:92} ]);
  const sections=[
    {x:0,name:'THE WRONG STARTER'}, {x:1450,name:'FERN FORK'},
    {x:2900,name:'TICKETS, PLEASE!'}, {x:SADDLE,name:'TOPS TAKES THE INSIDE LANE'},
    {x:tunnel.entrance,name:'THE WHISTLE WORKS'}, {x:SEAM,name:'THE PADDLE PARADE'}, {x:PHOTO,name:'PHOTO FINISH'}
  ];
  const s={};
  function ringBridge(i) {
    s.open[i]=true; s.rang[i]=G.time;
    if(!s.paidBells.has(i)) {
      s.paidBells.add(i);addScore(200,GATES[i],groundAt(GATES[i])-34);
    }
    G.goT=0;
  }
  function remember(e) { s.progress[e.type]=Math.max(1,e.hp-1); }
  function punchCleared() { s.punched=true; G.checkpoint=PUNCH+1; DerbyMachines.chime(1); }
  function organQuiet() {
    s.organDone=true; G.checkpoint=ORGAN_AT+1; DerbyMachines.chime(2);
    G.big={s:'THE VALVE IS OPEN!',t:90};
  }
  function breakBarrier(x) {
    if(s.broken.has(x)) return;
    s.broken.add(x);
    if(s.broken.size===hurdles.length) {
      DerbyMachines.chime(2);addScore(300,x,groundAt(x)-62);
      G.texts.push({x,y:groundAt(x)-48,s:'CLEAN SWEEP!',c:A.cream,t:90});
    }
  }
  function photoTaken() {
    s.hatch=1; s.cart=EGG_AT; s.caught=true;
    s.finishWait=Math.min(G.p.x,PHOTO+293);
    G.eb=[]; G.enemies.forEach(e=>{if(e.type!=='photoFinish') e.dead=true;});
    if(G.p.dead && G.lives<=1) G.lives=2;
    G.p.inv=Math.max(G.p.inv,240); G.p.steady=true; Music.play('dinodawn');   // safe through the ending, without blinking (review 2026-12)
  }
  function railY(x) {
    const lift=clamp((x-SADDLE)/360,0,1)*clamp((NET+130-x)/300,0,1);
    return Math.round(groundAt(x)-8-53*lift);
  }
  function rails(cx) {
    for(let x=Math.floor((cx-40)/30)*30;x<cx+W+30;x+=30) {
      const pivot=GATES.findIndex(v=>x>=v-30 && x<v+60);
      const y=railY(x), end=railY(x+30);
      if(pivot>=0) continue;
      A.line(x,y,x,Math.min(H+8,y+65),5,A.wood); A.line(x+1,y+1,x+1,y+62,1,'#da9a54');
      A.line(x,y+30,x+30,end+2,3,'#9b6946'); A.line(x,y,x+30,end,5,A.ink); A.line(x,y-2,x+30,end-2,2,'#d7cdb5');
      R(x+3,y,3,2,A.brass);
    }
    GATES.forEach((v,i)=>{
      if(v<cx-110||v>cx+W+110)return;
      const x=Math.ceil((v-30)/30)*30, y=railY(x), end=railY(x+90)-(1-s.angle[i])*35;
      // The old spur sinks into a pond. Ringing the bell joins the dry rails above it.
      A.line(x,y+3,x+93,y+30,4,A.wood);
      R(x+72,y+29,45,5,'#307895');R(x+82,y+29,19,1,A.mint);
      A.line(x,y,x+90,end,8,A.wood); A.line(x,y-3,x+90,end-3,3,A.cream);
      A.disk(x,y,5,A.brass); R(x+83,railY(x+90),9,7,A.wood);
      // The bell and signal stay on the post as the span falls and the cart takes its turn.
      const by=groundAt(v)-23, since=G.time-s.rang[i];
      RO(v-3,by,6,24,A.wood);
      A.bell(v,by,s.open[i]&&since<45?since/4:0);
      RO(v+18,by-26,15,12,A.ink);
      if(s.open[i]) A.shape([[v+21,by-23],[v+27,by-23],[v+27,by-25],[v+31,by-20],[v+27,by-16],[v+27,by-18],[v+21,by-18]],A.mint);
      else R(v+22,by-21,7,3,A.red);
      if(s.open[i] && since<75) {
        RO(v-27,by-44,54,13,A.ink);text('TRACK SET',v,by-41,A.mint,1,'center',null);
      }
    });
  }
  function vista(cx) {
    // Clip each landscape at its physical portal. The track and riders keep scrolling above it.
    const paint=(from,to,cam,draw)=>{
      const left=Math.max(-10,from-cx),right=Math.min(W+10,to-cx);
      if(right<=left)return;
      ctx.save();ctx.beginPath();ctx.rect(left,-10,right-left,H+20);ctx.clip();
      draw(cam);ctx.restore();
    };
    paint(-Infinity,tunnel.entrance,cx,L8.vista);
    paint(tunnel.entrance,tunnel.exit,cx,tunnel.backdrop);
    paint(tunnel.exit,SEAM,cx-extra,L8.vista);
    paint(SEAM,Infinity,cx-4000-extra,L8.vista);
  }
  function drawCourse(cx) {
    const near=(x,margin=80)=>x>=cx-margin && x<=cx+W+margin;
    if(near(SEAM)) A.pass(SEAM,groundAt(SEAM));
    for(const [x,dir] of [[tunnel.entrance,1],[tunnel.exit,-1]])
      if(near(x,100)) A.portal(x,railY(x)-52,groundAt(x),dir);
    rails(cx);
    tunnel.whistles(cx);
    DerbyParade.draw(cx);
    grandstands.forEach((x,i)=>{
      if(!near(x,170)) return;
      const y=groundAt(x);
      A.flags(x-9,y-104,153);
      for (let j=0;j<3;j++) {
        const seat=x+132+j*15, hop=Math.max(0,Math.sin((G.t-j*9)/16))*4;
        ctx.save();ctx.translate(seat,benches[i*2+1].y-hop);ctx.scale(0.7,0.7);
        M8.hatchling(0,0,G.p.x<seat?-1:1,{v:j,pose:'hop',t:G.t+j*8});ctx.restore();
      }
    });
    rosettes.forEach((r,i)=>{
      if(s.rosettes.has(i) || !near(r.x)) return;
      const y=r.y+Math.sin(G.t/12+i)*2;
      A.shape([[r.x-6,y+3],[r.x-8,y+13],[r.x-2,y+10],[r.x,y+13],[r.x+3,y+4]],A.red);
      A.disk(r.x,y,8,A.ink); A.disk(r.x,y,6,A.brass); drawStar(r.x,y,4,A.cream);
    });
    for(const [x,word] of [[318,'START'],[1580,'FERN FORK'],[3195,'TICKETS'],[3890,'INSIDE LANE'],[tunnel.entrance+64,'WHISTLE WORKS'],[5690+extra,'PARADE DOCK']]) {
      if(near(x,210)) {const y=groundAt(x);A.sign(x,y-62,word);A.flags(x-90,y-135,180);}
    }
    if(near(255)) {
      const y=groundAt(255);
      // The opening (upgrade 2026-12): ONE... TWO... THREE..., the baby pulls the cord (OOPS!), then TOPS bellows.
      const t=G.intro?s.introT:400;
      const hop=t>=87&&t<120?Math.sin((t-87)*Math.PI/33)*19:0;
      const drop=clamp((t-116)/12,0,1)*37;
      RO(250,y-90,5,90,A.wood);
      A.line(253,y-87,232,y-14-hop,2,A.cream);
      const flagY=y-87+drop;
      A.shape([[254,flagY],[287,flagY+2],[278,flagY+8],[285,flagY+15],[254,flagY+14]],A.red);
      R(255,flagY+2,24,2,A.cream);
      ctx.save();ctx.translate(135,y-2);ctx.scale(0.36,0.36);
      for(const x of [-23,0,24]) A.egg(x,0,false);ctx.restore();
      M8.captain(174,y,1,{pose:t>=116&&t<240?'panic':'walk',t:G.t});
      if(G.intro && t<120) {
        const n=Math.min(3,1+Math.floor(t/40)), w=['ONE...','TWO...','THREE...'][n-1];
        RO(150,y-78,48,13,A.ink);text(w,174,y-75,A.cream,1,'center',null);
      }
      M8.hatchling(231,y-hop,1,{v:2,pose:'hop',t:G.t});
    }
    if(near(VALVE,60)) {
      // The steam valve on the rail: shut (hissing) until BELLOWS goes quiet.
      const y=railY(VALVE);
      RO(VALVE+16,y-34,8,34,'#6b6f7a');RO(VALVE+10,y-40,20,8,A.red);A.disk(VALVE+20,y-44,5,A.brass);
      if(!s.organDone) {
        A.line(VALVE+20,y-30,VALVE-8,y-30,4,A.ink);
        for(let k=0;k<3;k++){const f=(G.t+k*9)%27;ctx.globalAlpha=(1-f/27)*0.6;A.disk(VALVE+8-f,y-30-f*0.4,2+f*0.1,'#cfede5');}
        ctx.globalAlpha=1;
      }
    }
    if(near(NET)) {
      const y=railY(NET);
      for(let j=0;j<6;j++){
        A.line(NET-25+j*9,y-10,NET-13+j*6,y+11,1,A.cream);
        A.line(NET-14+j*6,y+11,NET-3+j*8,y-10,1,A.cream);
      }
      A.sign(NET-62,y-58,'CATCH NET'); // left of the net: the LAGOON sign hangs at the pass just beyond it
    }
    if(near(PHOTO+316,160)) {
      const x=PHOTO+316,y=groundAt(x);
      A.finish(x,y); A.flags(x-95,y-140,235);
      A.finishGate(PHOTO+301,groundAt(PHOTO+301),s.hatch);
      if(babyX()+6<TAPE) A.line(x+3,y-17,x+107,y-17,2,A.red);
      else { A.line(x+3,y-17,x+39,y-4,2,A.red); A.line(x+73,y-5,x+107,y-17,2,A.red); }
    }
    if(cx+W>=PHOTO+30 && cx<=PHOTO+174) {
      // A picture goes up on the drying line after rings 1, 3 and 5 of the camera's seven.
      const rung=s.hatch?7:7-(s.progress.photoFinish||7);
      A.dryingLine(PHOTO,rung>=5?3:rung>=3?2:rung>=1?1:0);
    }
    if(near(s.cart)) {
      if(s.caught && G.p.ride && Math.abs(G.p.x-s.cart)<100)
        A.line(s.cart-15,railY(s.cart)-11,G.p.x+30,G.p.y-18,2,A.cream);
      A.cart(s.cart,railY(s.cart)-1,s.cart/6,s.hatch,stir());
    }
    if(s.hatch) {
      const x=babyX(), y=groundAt(x);
      if(s.hatch>=HATCH_FRAME) M8.hatchling(x,y-Math.max(0,12-(s.hatch-HATCH_FRAME)*0.38),1,{v:2,pose:'hop',t:G.t});
      M8.captain(PHOTO+427,groundAt(PHOTO+427),-1,{pose:'walk',t:G.t});
      // Oggle hands the hero the EGG-CUP TROPHY with the baby sitting in it.
      if(G.winT>0 && G.winT<120) trophy(G.p.x+G.p.facing*10,G.p.y-40,1);
      if(babyX()+6>=TAPE) for(let j=0;j<26;j++) {
        const px=PHOTO+165+(j*59)%285, py=50+(G.t*(1+j%2)+j*41)%168;
        R(px+Math.sin((G.t+j)/11)*4,py,2,3,[A.red,A.cream,A.mint][j%3]);
      }
    }
  }
  // How restless the egg is: still at the start, wobbling harder towards the net, peeking out once it is caught.
  function stir() { return s.caught?1:clamp((s.cart-JOIN)/(NET-JOIN),0,1)*0.9; }
  function trackCart() {
    const p=G.p;
    if(G.intro) {s.cart=275+clamp((s.introT-120)*1.1,0,195);return;}
    if(s.hatch) {
      s.hatch++;
      if(s.hatch===HATCH_FRAME) {DerbyMachines.chime(2); L8.BSFX.squeak();}
      if(babyX()+6<TAPE) p.x=Math.min(p.x,Math.max(s.finishWait,babyX()-16));
      if(babyX()+6>=TAPE && p.x>=TAPE-15 && !G.winT) {
        G.big={s:'WON BY A NOSE!',t:48}; G.winT=150;
      }
      return;
    }
    const chasing=p.x>=SADDLE && !s.caught;
    let dest=p.x+(p.ride&&s.caught?44:147);
    const closed=s.angle.findIndex(v=>v<1);
    if(closed>=0) dest=Math.min(dest,GATES[closed]-47);
    if(!s.punched) dest=Math.min(dest,PUNCH+148);
    if(chasing) {
      // Even if the hero stops, the cart coasts to the net. Until BELLOWS goes quiet it keeps just ahead (WHEEE! when a
      // rider closes in) and waits behind the steam valve past the tunnel; then one good charge before the net wins it.
      let speed=s.cart>p.x+155 && s.cart<NET-220?(p.ride?0.95:1.65):2.35;
      if(!s.organDone && s.cart<VALVE && p.x>s.cart-60) {
        speed=Math.max(speed,(p.ride?Math.max(0,p.vx):0)+2.2);
        if(!s.wheee || G.time-s.wheee>150) {s.wheee=G.time;G.texts.push({x:s.cart,y:railY(s.cart)-48,s:'WHEEE!',c:A.cream,t:60});}
      }
      dest=Math.min(NET,s.cart+speed,s.organDone?NET:VALVE);
      const early=s.organDone && p.ride && !p.dead && s.cart<NET-1 && p.x>=s.cart-38;
      if(!p.ride && !p.dead && s.cart<NET-1) p.x=Math.min(p.x,NET+12);
      if(early || (!p.dead && p.x>=NET-18 && s.cart>=NET-1)) {
        s.caught=true; DerbyMachines.chime(2);
        G.big={s:early?'CLEAN CATCH!':'SAFE IN THE NET!',t:94};
        if(early && !s.cleanCatch) {s.cleanCatch=true;addScore(400,p.x,p.y-52);}
      }
    }
    dest=Math.min(dest,EGG_AT);
    s.cart+=clamp(dest-s.cart,0,chasing?(s.organDone?2.35:4.5):4.4);
    if(s.caught && p.ride && p.x>=NET+50) {exitRide(p,false); L8.topsEnd(p.x-36); p.x+=10;}
    if(p.x>=NET+50 && !s.saddleClosed) {
      s.saddleClosed=true; G.props=G.props.filter(o=>o.k!=='tops' && o.k!=='topsrun');
    }
  }
  function load(cp) {
    if(!G.continues || !s.progress) {
      s.progress={};s.rosettes=new Set();s.broken=new Set();s.paidBells=new Set();s.cleanCatch=false;
    }
    s.open=SWITCH.map(at=>at<cp); s.angle=s.open.map(Number); s.punched=cp>PUNCH;
    s.rang=SWITCH.map(()=>-1000);
    G.enemies=G.enemies.filter(e=>e.type!=='derbyBarrier'||!s.broken.has(e.x));
    DerbyParade.load(cp);
    s.cart=cp?Math.min(cp+130,EGG_AT):275; s.hatch=0;
    s.caught=cp>=NET || (s.cleanCatch && cp>=SADDLE);
    s.organDone=cp>ORGAN_AT; s.wheee=0;
    tunnel.load();
    s.introT=0; s.song=null; s.lastHeart=-1800; s.saddleClosed=cp>=NET+50;
    if(!cp)L8.topsHelpAgain();
    if(cp<NET+50) L8.parkTops(Math.max(JOIN,cp+95),1,null,true);
    G.section=sections.reduce((idx,area,i)=>area.x<=cp?i:idx,0);G.banner.s=sections[G.section].name;
    G.pows=G.pows.filter(o=>!G.freed.has(o.id));
    L8.sceneWarm();
  }
  function tick() {
    if(G.t%4===0) L8.bakeSome(1);
    if(!s.hatch && G.cam.x>=PHOTO && !G.p.dead) G.p.x=Math.min(G.p.x,PHOTO+293);
    s.angle=s.angle.map((v,i)=>Math.min(1,v+(s.open[i]?0.028:0)));
    trackCart();
    tunnel.play();
    DerbyParade.collect();
    rosettes.forEach((r,i)=>{
      const p=G.p;
      // a rider sits about 30 px above TOPS's feet: a hop from the saddle reaches a rosette
      if(s.rosettes.has(i) || p.dead || Math.abs(p.x-r.x)>16 || Math.abs(p.y-(p.ride?30:0)-17-r.y)>21)return;
      s.rosettes.add(i);DerbyMachines.chime(i);addScore(s.rosettes.size===3?750:250,r.x,r.y);
      G.texts.push({x:r.x,y:r.y-18,s:'ROSETTES '+s.rosettes.size+'/3',t:85,c:A.cream});
    });
    for(const e of G.enemies) if((e.type==='photoFinish'||e.type==='ticketPunch'||e.type==='bellows') && !e.derbyReady) {
      e.derbyReady=true; e.hp=Math.min(e.hp,s.progress[e.type]||e.max); G.checkpoint=e.lock.at;
      if(e.type==='photoFinish') e.lastAct=DerbyMachines.photoAct(e);   // a continue does not repeat the act's tell
      G.banner=null; G.big=null;
      // The ticket inspector is a mini-boss now: its own WARNING band and tune (the camera's come with the boss lock).
      if(e.type!=='photoFinish') {G.warnT=160;Snd.noise(1.2,0.25,300);}
    }
    if(DIFF.low(G.p) && !G.p.dead && G.time-s.lastHeart>=DIFF.gap(1200) && !G.intro && !s.hatch) {
      s.lastHeart=G.time;dropItem('heart',G.p.x+30,groundAt(G.p.x+30)-40,0);
    }
    if(s.hatch)return;
    const lk=G.locks.find(l=>l.active&&!l.done);
    const song=lk?.boss?'derbyCamera':lk?.at===PUNCH?'derbyPunch':lk?.at===ORGAN_AT?'derbyOrgan':G.p.x>=NET&&G.p.x<PHOTO?'derbyParade':G.p.x>=SADDLE&&G.p.x<NET?'derbySprint':'derby';
    if(song!==s.song) {Music.play(song);s.song=song;}
  }
  function hud() {
    if(G.state!=='play' || G.intro || G.big || G.warnT>0) return;
    if(G.p.x>SADDLE && G.p.x<NET) {
      RO(239,5,109,24,A.ink);text('BARRIERS',246,9,A.cream,1,'left',null);
      hurdles.forEach((x,i)=>{
        const px=246+i*23;
        R(px,20,19,4,s.broken.has(x)?A.mint:'#59616e');
        if(s.broken.has(x)) R(px+3,19,2,6,A.cream);
      });
    }
    // On foot too: the egg is never out of sight for long.
    if(!s.caught && G.p.x<NET && s.cart>G.cam.x+W-26)
      A.eggCam(s.cart,NET);
    const machine=G.enemies.find(e=>e.active && !e.dead && (e.type==='ticketPunch'||e.type==='photoFinish'));
    let msg='';
    if(s.hatch) msg=s.hatch<HATCH_FRAME?'LOOK! A CRACK!':G.winT?'OFFICIAL FINISH PHOTO':'WALK WITH THE WINNER  >';
    else if(machine) {
      msg=DerbyMachines.hint(machine);
    }
    else if(G.enemies.some(e=>e.type==='bellows'&&e.active&&!e.dead)) msg=ENEMY_TYPES.bellows.hint(G.enemies.find(e=>e.type==='bellows'&&e.active&&!e.dead));
    else if(G.locks.some(l=>l.active&&!l.done&&SWITCH.includes(l.at))) {
      msg=G.enemies.some(e=>e.type==='derbyBell'&&!e.dead)?'SHOOT THE BELL TO LOWER THE BRIDGE':'BRIDGE DOWN!';
    }
    else if(G.p.x>=tunnel.entrance && G.p.x<tunnel.exit) msg=G.p.ride?'STEAM LIFTS YOU!  C: CHARGE THROUGH':'RIDE THE STEAM!';
    else if(G.p.x>SADDLE && G.p.x<NET && !s.caught && !s.organDone) msg='CATCH IT PAST THE WHISTLE WORKS!';
    else if(!G.p.ride && G.p.x>=JOIN-160 && G.p.x<SADDLE && G.props.some(o=>o.k==='tops' && !o.dead && Math.abs(o.x-G.p.x)<230))
      msg=G.props.find(o=>o.k==='tops' && !o.dead && Math.abs(o.x-G.p.x)<230).x<G.p.x?'<  TOPS WANTS TO RACE! WALK INTO HER':'TOPS WANTS TO RACE! WALK INTO HER  >';
    else if(G.p.x>SADDLE && G.p.x<NET) msg=s.caught?'EGG SAFE!  TO THE FINISH  >':G.p.ride?'C: CHARGE!  CATCH THE EGG  >':'CATCH THE EGG!  TOPS CAN HELP  >';
    else msg=DerbyParade.hint();
    const cam=G.enemies.find(e=>e.type==='photoFinish' && e.active && !e.dead);
    if(cam) {
      const n=DerbyMachines.photoAct(cam);
      text('ACT '+n+' OF 3',141,55,'#ffe066');
      for(let i=0;i<3;i++){R(212+i*10,55,7,7,'#1a1020');R(213+i*10,56,5,5,i<n?'#ffe066':'#3a3f5c');}
    }
    if(msg) { const w=msg.length*6+14;R((W-w)/2,H-19,w,14,'rgba(22,28,33,0.9)');text(msg,W/2,H-16,A.cream,1,'center'); }
    if(s.hatch>181 && G.winT>0) {
      for(const x of [22,W-22]) for(const y of [44,H-32]) {
        A.line(x,y,x+(x<W/2?12:-12),y,2,A.cream); A.line(x,y,x,y+(y<H/2?12:-12),2,A.cream);
      }
      if(G.winT<102) {
        finishPhoto(18,56+Math.max(0,(G.winT-84)*3),1);
      }
    }
  }
  function trophy(x,y,scale) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    RO(-10,14,20,4,A.ink);R(-8,15,16,2,A.brass);RO(-3,6,6,9,A.brass);
    A.shape([[-13,-6],[13,-6],[9,6],[-9,6]],A.ink);A.shape([[-11,-5],[11,-5],[8,5],[-8,5]],'#ffd34d');
    R(-9,-4,3,7,'#fff0bd');
    for(const d of [-1,1]) A.line(d*12,-3,d*17,2,2,A.ink);
    ctx.save();ctx.translate(0,-4);ctx.scale(0.5,0.5);M8.hatchling(0,0,1,{v:2,pose:'hop',t:G.t});ctx.restore();
    ctx.restore();
  }
  function finishPhoto(x,y,scale) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-0.035);ctx.scale(scale,scale);
    RO(1,2,142,105,A.ink);R(0,0,142,105,'#fff3d4');R(5,5,132,79,'#75bdbb');
    R(5,62,132,22,'#adc878');A.flags(5,8,131);
    M8.tops(36,77,1,{pose:'happy',t:16});
    drawHero(HEROES[G.hero],76,76,1,{pose:'idle',t:8,aim:'fwd'});
    trophy(97,58,1.2);
    M8.captain(120,76,-1,{pose:'walk',t:4});
    if(DerbyParade.count()===3) {
      R(31,13,80,11,A.ink);text('GRAND MARSHAL',71,15,A.brass,1,'center',null);
    }
    if(s.cleanCatch) {
      R(35,25,72,11,A.teal);text('CLEAN CATCH',71,27,A.cream,1,'center',null);
    }
    ctx.restore();
    // the caption is drawn unscaled, so it stays readable on the win screen
    const cap=s.rosettes.size===3?'GOLD DERBY FINISH!':'WINNER BY A NOSE!';
    text(cap,x+71*scale,y+88*scale,A.wood,1,'center',null);
  }
  const intro={
    start(){s.introT=0;G.introKeys={};},
    update(){s.introT++;
      if(s.introT%40===1 && s.introT<120) Snd.tone('triangle',392,392,0.12,0.08);
      if(s.introT===120)DerbyMachines.chime(0);
      // TOPS's bellow from off the right edge
      if(s.introT===240) {Snd.tone('sawtooth',180,90,0.6,0.12);Snd.noise(0.4,0.08,400);}
      // skipped with Enter only, after 20 frames (a child pressing fire no longer skips it by accident)
      if(s.introT>=360 || (s.introT>20 && pressed.Enter)) {s.cart=470;G.big={s:'CATCH THAT EGG!',t:98};return true;}return false;},
    draw(){R(0,H-26,W,26,A.ink);
      text(s.introT<120?'READY FOR THE GREAT EGGCUP DERBY?':s.introT<240?'OOPS! THE BABY PULLED THE STARTER!':'TOPS! AFTER THAT EGG!',W/2,H-18,A.cream,1,'center');
      if(s.introT>=240) {RO(W-118,H-62,110,15,A.ink);text('ROAAAR! >>>',W-63,H-59,A.brass,1,'center',null);}
      text('ENTER: SKIP',W-7,41,A.cream,1,'right');}
  };
  function preview(x,y,w,h) {
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h+12);ctx.clip();ctx.translate(x,y);ctx.scale(w/180,h/96);
    ctx.save();ctx.scale(180/W,108/H);L8.vista(4650);ctx.restore();
    A.flags(0,4,180);
    for(let px=86;px<190;px+=22) {
      const py=48+(px-86)*0.12;
      A.line(px,py,px,94,4,A.wood);A.line(px,py+20,px+22,py+3,3,A.wood);
    }
    A.line(82,48,180,60,5,A.ink);A.line(82,46,180,58,2,A.cream);
    A.cart(133,52,G.t/12);
    M8.tops(46,83,1,{pose:'charge',t:G.t,rider(fr) {
      drawHero(HEROES[G.hero],46+fr.seat[0],83+fr.seat[1],1,{pose:'idle',aim:'fwd',t:G.t});
    }});
    ctx.restore();
    L8.sceneWarm();L8.bakeSome(5);
  }
  const wave=(t,d,extra={})=>({t,side:1,d,...extra});
  const racers=(xs,t)=>xs.map(x=>({x,t}));
  const terrain=[...L8.level.terrain.filter(([x])=>x<tunnel.entrance),...tunnel.terrain,
    ...L8.level.terrain.filter(([x])=>x>tunnel.entrance && x<SEAM-extra).map(([x,y])=>[x+extra,y]),[SEAM,L8.groundAt(SEAM-extra-4000)],
    ...L8.level.terrain.filter(([x])=>x>SEAM-extra-4000 && x<3000).map(([x,y])=>[x+4000+extra,y])];
  const course={
    mission:'MISSION 9',title:'GREAT EGGCUP DERBY',end:END,heroStart:92,terrain,sections,plats:[...benches,DerbyParade.deck],
    music:'derby',bossMusic:'derbyCamera',clearMusic:'dinodawn',startText:'CATCH THAT EGG!',startSay:'The great eggcup derby!',
    pauseHint:'RING THE BRASS BELLS. BRING THE EGG HOME!', freedLabel:'FANS HELPED',
    // Hearts wait before each fight and on the lava lane; the other blocks hold a coin or a bomb (upgrade 2026-12).
    props:[[500,'coin'],[1250,'B'],[2480,'coin'],[3090,'heart'],[4370,'heart'],[tunnel.entrance+640,'heart'],[5650+extra,'coin'],[6200+extra,'heart']]
      .map(([x,item])=>({x,k:'amber',item})),
    pows:[380,1260,2050,2750,3820,tunnel.entrance+410,5720+extra,6310+extra].map((x,i)=>({x,kind:'derbyFan',item:['H','heart','D','heart'][i%4]})),
    spawns:[...racers([870,2300,2920,4020,4760,tunnel.entrance+625,5640+extra],'derbyReel'),
      ...racers([1180,2560,4260],'derbyRaptor'),...racers([1530,4570],'derbySpitter'),
      ...racers([1600,1645,2970,3005,4920,4960],'derbyCompy'),
      ...racers(hurdles,'derbyBarrier'),
      {x:5020,t:'derbyPtero',mode:'swoop'},
      // The derby's own wind-up robots (upgrade 2026-12); PEEPERs take the place of Mission 6's bats.
      ...racers([1340,3020,6000+extra],'corny'),
      ...racers([2150,3920],'shutterbug'),{x:6160+extra,t:'shutterbug',deck:true},
      ...racers([4330,4680,4870],'springfin'),
      ...racers([tunnel.entrance+130,tunnel.entrance+370],'peeper')],
    locks:[{at:SWITCH[0],waves:[wave('derbyBell',1,{bridge:0})]},
      {at:980,waves:[wave('derbyReel',10),wave('derbyRaptor',140),wave('corny',235)]},
      {at:SWITCH[1],waves:[wave('derbyBell',1,{bridge:1}),wave('derbyReel',25)]},
      {at:2480,waves:[wave('derbyRaptor',10),{t:'derbyCompy',d:95,side:-1},wave('derbySpitter',180),wave('shutterbug',240)]},
      {at:PUNCH,waves:[wave('ticketPunch',22)]},
      {at:ORGAN_AT,waves:[wave('bellows',30)]},
      {at:PHOTO,boss:true,waves:[wave('photoFinish',55)]}],
    load,beforePlayerUpdate:DerbyParade.move,update:tick,intro,preview,menuBG:()=>L8.menuBG(),drawBG:vista,drawGround:drawCourse,drawHUD:hud,
    drawWinExtras() {
      if(G.endT>92) {
        finishPhoto(352,126,0.82);
        const catchName=s.cleanCatch?'CLEAN CATCH':'NET SAVE';
        R(140,193,200,18,'rgba(12,18,29,0.88)');
        text(catchName+'   PENNANTS '+DerbyParade.count()+'/3',W/2,193,A.cream,1,'center');
        text('ROSETTES '+s.rosettes.size+'/3',W/2,203,A.cream,1,'center');
      }
    },
    drawPlat(pl) {
      if(pl===DerbyParade.deck) return; // the boat's roof is already painted with its hull
      for(let x=pl.x+5;x<pl.x+pl.w;x+=26) A.line(x,pl.y,x,groundAt(x),3,A.wood);
      RO(pl.x,pl.y,pl.w,6,A.teal);R(pl.x+1,pl.y,pl.w-2,2,A.cream);
    }
  };
  const baby=POW_KINDS.hatchling;
  POW_KINDS.derbyFan={...baby,thanks:'GO TEAM!',onFree(o){DerbyMachines.chime(o.id);},
    draw(o){if(o.state!=='tied'){baby.draw(o);return;}
      A.line(o.x+9,o.y-8,o.x+9,o.y-29,2,A.wood);
      A.shape([[o.x+10,o.y-29],[o.x+23,o.y-26],[o.x+10,o.y-21]],A.red);
      M8.hatchling(o.x,o.y,1,{v:o.id%4,pose:'hop',t:o.t});
    }};
  LEVELS.push(course);
  return {ringBridge,remember,punchCleared,photoTaken,breakBarrier,organQuiet};
})();
