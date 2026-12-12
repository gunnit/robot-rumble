'use strict';
// The brass bells are physical targets. A single shot, boomerang, horn or bomb can ring each opening once.
const DerbyMachines = (() => {
  const A = DerbyArt;
  const chime = n => {
    const f = [523.25,659.25,783.99][n%3];
    Snd.tone('sine',f,f,0.27,0.13); Snd.tone('triangle',f*2,f*1.98,0.14,0.045);
  };
  const setPhase = (e, phase) => { e.phase = phase; e.clock = 0; };
  // The valley robots are asleep after Mission 8. These are the old course's wind-up imitations.
  for(const [name,base,height] of [
    ['derbyCompy','compy',10],['derbyRaptor','raptor',24],
    ['derbyPtero','ptero',0],['derbySpitter','spitter',21]
  ]) {
    const original=ENEMY_TYPES[base];
    ENEMY_TYPES[name]={...original,update(e) {
      original.update(e);
      // When a racer shelters in the stands, ground toys below the bench run down their springs.
      if(base!=='ptero' && Math.abs(e.x-G.p.x)<56 && LV.plats.some(pl=>
        G.p.x>=pl.x-4 && G.p.x<=pl.x+pl.w+4 && G.p.y<=pl.y+2 && e.y>=pl.y+12)) {
        e.underBench=(e.underBench||0)+1;
        if(e.underBench>=150) {sparks(e.x,e.y-12,5,A.brass);e.dead=true;}
      } else e.underBench=0;
    },draw(e){
      ctx.save();ctx.translate(e.x,e.y-height);ctx.scale(-e.facing,1);A.key(2,0,e.t);ctx.restore();
      original.draw(e);
    }};
  }
  function stripeFrame(x,y,w,h) {
    R(x-w/2,y-h,w,h,'rgba(45,28,44,0.27)');
    R(x-w/2,y-3,w,4,A.ink);
    for(let i=0;i<w;i+=8) R(x-w/2+i,y-3,4,2,A.brass);
    for(const dir of [-1,1]) {
      const end=x+dir*w/2;
      R(end-2,y-h-2,5,h+2,A.ink); R(end-1,y-h,2,h-2,A.cream);
      const start=end-(dir>0?10:1);
      R(start,y-h-3,13,5,A.ink);R(start+1,y-h-2,10,2,A.cream);
    }
  }
  ENEMY_TYPES.derbyBell = {
    hp:1, contact:'none',
    make(e,s) { e.x=e.lock.at+345; e.y=groundAt(e.x); e.bridge=s.bridge; },
    box:e=>({x:e.x-15,y:e.y-38,w:31,h:32}), update() {},
    draw(e) {
      text('RING!',e.x,e.y-53,A.cream,1,'center');
    },
    onKill(e) { Derby.ringBridge(e.bridge); chime(e.bridge); sparks(e.x,e.y-24,8,A.brass); }
  };
  ENEMY_TYPES.derbyReel = {
    hp:3, melee:true, contact:e=>e.phase==='roll'?'hurt':'none',
    box:e=>({x:e.x-12,y:e.y-24,w:24,h:24}),
    make(e) { setPhase(e,e.lock?'enter':'wind'); e.turn=0; e.passes=0; },
    update(e) {
      e.clock++;
      if(e.phase==='enter') {
        e.x+=e.facing*1.6; e.turn+=e.facing*0.12; e.y=groundAt(e.x);
        if(e.x>=G.cam.x+36 && e.x<=G.cam.x+W-36) setPhase(e,'wind');
      } else if(e.phase==='wind') {
        e.facing=G.p.x<e.x?-1:1;
        if(e.clock>=65 && Math.abs(e.x-G.p.x)<230) setPhase(e,'tell');
      } else if(e.phase==='tell') {
        if(e.clock>=57) { setPhase(e,'roll'); Snd.tone('triangle',300,170,0.12,0.07); }
      } else {
        e.x+=e.facing*2.15; e.turn+=e.facing*0.17; e.y=groundAt(e.x);
        if(e.clock>96 || e.x<G.cam.x+14 || e.x>G.cam.x+W-14) {
          e.passes++;
          if(e.passes>=2) { sparks(e.x,e.y-12,7,A.brass); e.dead=true; }
          else setPhase(e,'wind');
        }
      }
    },
    draw(e) {
      A.key(e.x+7,e.y-18,e.t); A.wheel(e.x,e.y-13,13,e.turn);
      if(e.phase==='tell') { text('!',e.x,e.y-39,A.brass,1,'center'); text(e.facing<0?'<<<':'>>>',e.x+e.facing*26,e.y-9,A.cream,1,'center'); }
    },
    onKill(e) { debris(e.x,e.y-12,7,A.brass); sparks(e.x,e.y-13,6,A.mint); addScore(100,e.x,e.y-20); }
  };
  ENEMY_TYPES.derbyBarrier = {
    hp:6, contact:'block', box:e=>({x:e.x-12,y:e.y-36,w:24,h:36}), update(){},
    draw(e) {
      RO(e.x-9,e.y-27,6,27,A.wood); RO(e.x+6,e.y-27,6,27,A.wood);
      RO(e.x-16,e.y-37,33,16,A.ink);
      for(let i=0;i<4;i++) A.line(e.x-14+i*8,e.y-24,e.x-7+i*8,e.y-34,4,A.brass);
    },
    onKill(e) { debris(e.x,e.y-26,12,A.brass); Snd.noise(0.13,0.13,520); addScore(100,e.x,e.y-29); Derby.breakBarrier(e.x); }
  };
  function makeMachine(e) {
    e.x=e.lock.at+344; e.y=groundAt(e.x); e.mark=e.x; e.waves=[]; e.spools=[]; e.queue=[]; e.lastAct=1; setPhase(e,'walk');
  }
  // The press first lowers its jaw, then sends a roll of tickets down the track.
  ENEMY_TYPES.derbyTicketRoll = {
    hp:2, contact:'none', box:e=>({x:e.x-12,y:e.y-27,w:24,h:27}),
    make(e,s) { e.dir=s.dir; if(s.edge){e.y=groundAt(e.x);e.airborne=false;} else {e.y=groundAt(e.x)-34;e.vy=-1.9;e.airborne=true;} },
    update(e) {
      e.x+=e.dir*(e.airborne?1.35:2.35);
      const floor=groundAt(e.x);
      if(e.airborne) {
        e.vy+=0.19;e.y+=e.vy;
        if(e.y<floor) return;
        e.airborne=false;Snd.tone('triangle',196,110,0.07,0.07);
      }
      e.y=floor;
      const gap=(G.p.x-e.x)*e.dir;
      if(gap<=8) {
        if(gap>=-10 && !G.p.dead && G.p.y>e.y-17) hurtPlayer();
        debris(e.x,e.y-12,5,A.cream);e.dead=true;
      } else if(e.x<G.cam.x-25 || e.x>G.cam.x+W+25) e.dead=true;
    },
    draw(e) {
      if(e.airborne) R(e.x-9,groundAt(e.x)-1,18,2,A.wood);
      A.ticketRoll(e.x,e.y-13,e.dir,e.t/5);
    },
    onKill(e) { debris(e.x,e.y-14,7,A.cream); chime(0); }
  };
  // What each ring of the bell starts next (upgrade 2026-12): the TICKET PUNCH has four holes, the PHOTO FINISH seven
  // rings in three acts (1-3 PORTRAITS, 4-5 ACTION SHOTS, 6-7 GROUP PHOTO).
  const PUNCH_PLAN=['stamp','roll','double','return'];
  const PHOTO_PLAN=['portrait','double','low','dexp','dexp','cheese','quick'];
  const ring=e=>e.max-e.hp;                 // rings already rung
  const actOf=r=>r<3?1:r<5?2:3;
  const photoAct=e=>actOf(ring(e));
  // The ticket inspector and the photographer share these numbers: the aim bar lasts 72 frames for every frame.
  const AIM=72, PRINT_FEED=48, PRINT_SPEED=2.5, PRINT_CUE=27;
  // The ticket roll from the launcher and the camera's print come from the machine; RETURN TICKET and TWO PRINTS add
  // one from the far screen edge, timed to reach the hero 60 frames after the first.
  const stripe=(x,y,w,h)=>stripeFrame(x,y,w,h);
  const EGG_AT=e=>e.lock.at+236;
  function frameShot(e,photo,kind) {
    e.shot=kind;
    const at=e.lock.at, p=G.p;
    const lo=photo?at+36:at+40, hi=photo?at+293:at+420;
    let mark=kind==='stamp'?e.x-48:clamp(p.x,lo,hi);
    if(kind==='double') {
      // The punch keeps its body clear of its own frames: the gap opens on the side away from the machine.
      mark=photo?clamp(mark+(mark<at+155?52:-52),at+62,at+242):clamp(p.x+(e.x>p.x?-52:52),at+70,at+400);
      // The star is never placed on the egg cart (it waits at the hatching spot).
      if(photo && Math.abs(mark-EGG_AT(e))<45) mark=EGG_AT(e)-45;
    }
    e.mark=mark;
    const W_={stamp:58,portrait:66,double:58,low:124}, H_={stamp:47,portrait:80,double:photo?80:47,low:11};
    if(kind==='double') {
      // The punch's two dies strike 40 frames apart; the camera's double is one picture.
      e.frames=[-62,62].map((dx,i)=>({x:mark+dx,w:58,h:H_.double,snap:AIM+(photo?0:i*40),n:photo?0:i+1}));
    } else if(kind==='dexp') {
      e.frames=[{x:mark,w:66,h:80,snap:AIM,n:1},{x:mark,w:124,h:11,snap:AIM+40,n:2,low:true}];
    } else e.frames=[{x:mark,w:W_[kind],h:H_[kind],snap:AIM,low:kind==='low'}];
  }
  function cheeseShot(e) {
    const at=e.lock.at, mats=[at+75,at+125,at+175];
    e.shot='cheese'; e.mats=mats;
    // Three hops, never ending where the hero already stands.
    let last=mats.reduce((b,m)=>Math.abs(m-G.p.x)<Math.abs(b-G.p.x)?m:b,mats[0]);
    e.hops=[]; for(let i=0;i<3;i++){ const opts=mats.filter(m=>m!==last); last=opts[Math.floor(Math.random()*opts.length)]; e.hops.push(last); }
    e.mark=last;
    const left=at+4, right=at+300;
    e.frames=[{x:(left+last-25)/2,w:last-25-left,h:80,snap:AIM,group:true},{x:(last+25+right)/2,w:right-last-25,h:80,snap:AIM,group:true}];
  }
  const lastSnap=e=>Math.max(...e.frames.map(f=>f.snap));
  // The frame the hero should read right now: the first one that has not snapped yet.
  const liveFrame=e=>e.frames.filter(f=>e.clock<f.snap+6).sort((a,b)=>a.snap-b.snap)[0]||e.frames[e.frames.length-1];
  function escapeCue(e) {
    if(e.phase==='cheese') return 'WATCH THE STAR!';
    const f=liveFrame(e);
    if(e.shot==='cheese') return Math.abs(G.p.x-e.mark)<=20?'SMILE!':'BE ON THE STAR!';
    if(e.shot==='double') {
      if(e.type==='ticketPunch') return 'STAND IN THE GAP!';
      if(Math.abs(G.p.x-e.mark)<=26) return 'HOLD HERE';
      return G.p.x>e.mark?'< TO THE STAR':'TO THE STAR >';
    }
    if(e.shot==='dexp') return f.low?(e.clock>=f.snap-11?'2: JUMP!':'2: LOW SHOT'):'1: STEP OUT!';
    if(f.low) return e.clock>=f.snap-11?'JUMP!':'LOW SHOT';
    if(e.shot==='stamp') return 'STEP OFF!';
    if(e.mark>=e.lock.at+245) return '< STEP LEFT';
    if(e.mark<=e.lock.at+50) return 'STEP RIGHT >';
    return 'STEP OUT!';
  }
  function hint(e) {
    if(e.phase==='open') {
      const box=ENEMY_TYPES[e.type].box(e), p=G.p;
      const aimY=p.y-(p.crouch?11:19), dx=box.x+box.w/2-p.x;
      if(Math.abs(dx)>25 && p.facing*dx<0) return dx<0?'TURN LEFT. X: RING THE BELL':'TURN RIGHT. X: RING THE BELL';
      if(p.onGround && (aimY<box.y-1 || aimY>box.y+box.h+1)) return 'MOVE CLOSER TO LINE UP WITH THE BELL';
      return 'SHOOT THE BRASS BELL!';
    }
    if(e.phase==='feed') return e.shot==='return'?'TICKET ROLLS: BOTH SIDES!':'TICKET ROLL COMING!';
    if(e.phase==='roll') return 'Z: JUMP THE ROLL   X: BREAK IT';
    const w=e.waves.find(v=>!v.passed && v.age>=0);
    if(w) return w.cued?'JUMP!':e.waves.filter(v=>!v.passed).length>1?'PRINTS FROM BOTH SIDES!':'PRINT COMING';
    if(e.phase==='act') return photoAct(e)===2?'ACT 2: ACTION SHOTS!':'ACT 3: GROUP PHOTO!';
    if(e.phase==='cheese') return 'SAY CHEESE! WATCH WHERE THE STAR STOPS';
    if(e.phase==='aim') {
      if(e.shot==='cheese') return 'BE ON THE STAR!';
      if(e.shot==='dexp') return 'STEP OUT OF FRAME 1, THEN JUMP FRAME 2!';
      if(e.shot==='double') return e.type==='ticketPunch'?'STAND IN THE GAP BETWEEN THE STAMPS':'STAND ON THE STAR BETWEEN THE FRAMES';
      if(e.shot==='low') return 'LOW SHOT: JUMP AT THE BEEP!';
      return e.shot==='portrait'?'LEAVE THE CHALK FRAME':'LURE THE STAMP. STEP ASIDE!';
    }
    return e.type==='photoFinish'?'WATCH THE LENS':'WATCH THE TICKET PUNCH';
  }
  // Prints: one from the camera, and in act 2 a second from the left edge, 60 frames behind the first.
  function startPrints(e,two) {
    const p=G.p, dir=p.x<e.x?-1:1;
    const t1=PRINT_FEED+Math.max(0,Math.abs(p.x-e.x)-8)/PRINT_SPEED;
    e.waves=[{x:e.x,dir,age:0,cued:false,passed:false,shot:e.shot}];
    if(two) {
      const x=dir<0?G.cam.x+16:G.cam.x+W-16;
      const t2=PRINT_FEED+Math.max(0,Math.abs(p.x-x)-8)/PRINT_SPEED;
      e.waves.push({x,dir:-dir,age:-Math.round(Math.max(0,t1+60-t2)),cued:false,passed:false,shot:e.shot,edge:true});
    }
  }
  function updateWaves(e) {
    const p=G.p;
    for(const w of e.waves) {
      w.age++;
      if(w.age<0) continue;
      if(w.age>PRINT_FEED) w.x+=w.dir*PRINT_SPEED;
      const gap=(p.x-w.x)*w.dir;
      const closing=Math.max(0.5,PRINT_SPEED-p.vx*w.dir);
      const arrival=Math.max(0,PRINT_FEED-w.age)+(gap-8)/closing;
      if(!w.passed && !w.cued && gap>=0 && arrival<=PRINT_CUE) {
        w.cued=true;Snd.tone('triangle',784,988,0.12,0.11);
      }
      if(!w.passed && w.age>PRINT_FEED && gap<=8) {
        w.passed=true;
        if(gap>=-12 && !p.dead && p.y>groundAt(p.x)-9) hurtPlayer();
      }
      if(w.age>300 || w.x<G.cam.x-20 || w.x>G.cam.x+W+20) w.gone=true;
    }
    e.waves=e.waves.filter(w=>!w.gone);
  }
  function drawWaves(e) {
    for(const w of e.waves) {
      if(w.age<-PRINT_FEED) continue;
      const y=groundAt(w.x);
      if(w.age<0) { text(w.dir<0?'<<<':'>>>',w.x+w.dir*14,y-17,A.brass,1,'center'); continue; }
      const fed=Math.min(1,w.age/PRINT_FEED);
      if(fed<1) {
        ctx.save();ctx.beginPath();ctx.rect(w.x-13,y-48,26,26*fed);ctx.clip();
        A.photograph(w.x,y-61+26*fed,w.shot);ctx.restore();
        text(w.dir<0?'<<<':'>>>',w.x+w.dir*32,y-17,A.brass,1,'center');
      } else {
        R(w.x-13,y-1,26,2,A.wood);
        ctx.save();ctx.translate(w.x,y-7);ctx.scale(1,0.60);A.photograph(0,0,w.shot);ctx.restore();
      }
      if(w.cued && !w.passed) {
        RO(G.p.x-18,G.p.y-53,36,13,A.ink);text('JUMP!',G.p.x,G.p.y-50,A.brass,1,'center',null);
      }
    }
  }
  function openBell(e) { setPhase(e,'open');chime(0); }
  function begin(e,photo) {
    const r=ring(e);
    let kind=e.queue.length?e.queue.shift():photo?PHOTO_PLAN[r]:PUNCH_PLAN[r];
    if(kind==='quick') { e.queue=['double','low']; kind='portrait'; }
    if(kind==='roll' || kind==='return') {
      e.shot=kind; e.rollDir=G.p.x<e.x?-1:1; e.since=0; setPhase(e,'feed'); chime(0); return;
    }
    if(kind==='cheese') { cheeseShot(e); setPhase(e,'cheese'); chime(0); return; }
    frameShot(e,photo,kind);
    setPhase(e,'aim'); Snd.tone('triangle',392,523,0.15,0.11);
  }
  function spawnSpool(e,x,dir,edge) {
    const s=makeEnemy({t:'derbyTicketRoll',x,dir,edge});
    G.enemies.push(s); e.spools.push(s); if(!e.spool) e.spool=s;
    Snd.tone('triangle',392,196,0.22,0.09);
  }
  function machineUpdate(e,photo) {
    if(e.dying) return;
    e.clock++;
    if(photo) updateWaves(e);
    if(e.phase==='walk') {
      const at=e.lock.at, r=ring(e);
      let dest=at+[378,328,348,358,338,348,328][Math.min(r,6)];
      if(!photo) {
        if(e.clock===1) e.feedSide=G.p.x<at+225?1:-1;
        const next=PUNCH_PLAN[r];
        dest=next==='stamp'?clamp(G.p.x+48,at+60,at+414):next==='double'?(G.p.x+150<=at+414?G.p.x+150:Math.max(at+60,G.p.x-150))
          :at+(e.feedSide>0?362:91);
      }
      e.x+=clamp(dest-e.x,-2.4,2.4);e.y=groundAt(e.x);
      // The first aim waits until the WARNING band has gone; a print still on its way is never joined by a picture.
      const ready=e.clock>=(e.queue.length?60:95) && G.warnT<=0 && !e.waves.some(w=>!w.passed);
      if(ready) begin(e,photo);
    } else if(e.phase==='cheese') {
      // The star hops from mat to mat, a tone and an arc for each hop, then stays.
      if(e.clock%20===1) Snd.tone('sine',[523,659,784][Math.floor(e.clock/20)%3],[523,659,784][Math.floor(e.clock/20)%3]*1.2,0.1,0.09);
      if(e.clock>=60) { setPhase(e,'aim'); Snd.tone('triangle',392,523,0.15,0.11); }
    } else if(e.phase==='aim') {
      for(const f of e.frames) {
        if(e.clock===f.snap-36) Snd.tone('triangle',523,659,0.1,0.09);
        if(f.low && e.clock===f.snap-11) Snd.tone('sine',880,1046,0.13,0.14);
        if(e.clock===f.snap) Snd.noise(0.12,0.1,photo?1100:360);
        if(e.clock===f.snap+6) {
          const p=G.p;
          if(!p.dead && Math.abs(p.x-f.x)<f.w/2-2 && p.y>groundAt(f.x)-f.h+2) hurtPlayer();
          debris(f.x,groundAt(f.x)-3,5,photo?A.cream:A.wood);
        }
      }
      if(e.clock>=lastSnap(e)+18) {
        if(e.queue.length) setPhase(e,'walk'); else openBell(e);
      }
    } else if(e.phase==='feed') {
      if(e.clock>=70 && !e.spools.length) spawnSpool(e,e.x+e.rollDir*22,e.rollDir,false);
      if(e.clock>=70) setPhase(e,'roll');
    } else if(e.phase==='roll') {
      // RETURN TICKET: the second roll leaves the far edge so that it reaches the hero 60 frames after the first.
      if(e.shot==='return' && e.spools.length===1) {
        const first=e.spools[0], p=G.p, x=e.rollDir<0?G.cam.x+10:G.cam.x+W-10;
        const d=Math.max(0,Math.abs(p.x-x)-8)/2.35;
        let t1=null;
        if(first.dead) t1=-(e.since=(e.since||0)+1);
        else if(!first.airborne) t1=Math.max(0,(p.x-first.x)*first.dir-8)/2.35;
        if(t1!==null && d>=t1+60) spawnSpool(e,x,-e.rollDir,true);
      }
      if(e.spools.length>=(e.shot==='return'?2:1) && e.spools.every(s=>s.dead)) {
        e.spools=[];e.spool=null;openBell(e);
      }
    } else if(e.phase==='open' && e.clock>190) setPhase(e,'walk');
    else if(e.phase==='reset' && e.clock>62 && !e.waves.some(w=>!w.passed)) {
      // PHOTO FINISH: a new act winds its key first.
      if(photo && e.lastAct!==photoAct(e)) { e.lastAct=photoAct(e); setPhase(e,'act'); Snd.tone('square',196,392,0.35,0.08); }
      else setPhase(e,'walk');
    } else if(e.phase==='act' && e.clock>=40) setPhase(e,'walk');
  }
  function drawFrames(e) {
    const photo=e.type==='photoFinish';
    for(const f of e.frames) {
      if(e.clock>=f.snap+18) continue;
      stripe(f.x,groundAt(f.x),f.w,f.h);
      if(!photo && e.shot==='double' && e.clock>=f.snap-8) {
        // The second die drops on its frame like the first.
        const k=clamp((e.clock-(f.snap-8))/8,0,1), top=groundAt(f.x)-f.h-14, y=top+(f.h-1)*k;
        RO(f.x-3,top-20,6,y-top+20,'#a4b8aa');RO(f.x-27,y-13,54,13,A.red);
        for(let j=0;j<5;j++)A.line(f.x-23+j*9,y-3,f.x-17+j*9,y-11,3,A.brass);
      }
      if(f.n) { const y=groundAt(f.x)-f.h-12; RO(f.x-6,y,12,11,A.ink); text(String(f.n),f.x,y+2,A.brass,1,'center',null); }
    }
    if(e.shot==='double') {
      const x=e.mark,y=groundAt(x);
      RO(x-25,y-5,50,5,A.teal);
      for(const side of [-1,1]) {
        const edge=x+side*24;
        A.line(edge,y-4,edge,y-19,4,A.ink);A.line(edge,y-5,edge,y-18,2,A.mint);
      }
      if(photo) {drawStar(x,y-15,11,A.ink);drawStar(x,y-15,8,'#ffe276');}
    }
    if(e.shot==='cheese') {
      for(const m of e.mats) { const y=groundAt(m); RO(m-25,y-5,50,5,A.teal); R(m-22,y-4,44,1,A.mint); }
      // The star: hopping along dotted arcs, then resting on its mat.
      let sx=e.mark, sy=groundAt(e.mark)-15;
      if(e.phase==='cheese') {
        const i=Math.min(2,Math.floor(e.clock/20)), k=(e.clock%20)/20;
        const from=i===0?e.hops[0]-(e.hops[1]-e.hops[0]||50):e.hops[i-1], to=e.hops[i];
        sx=from+(to-from)*k; sy=groundAt(sx)-15-Math.sin(k*Math.PI)*30;
        for(let j=0;j<=6;j++){ const kk=j/6, ax=from+(to-from)*kk; R(ax,groundAt(ax)-15-Math.sin(kk*Math.PI)*30,2,2,A.cream); }
      }
      drawStar(sx,sy,11,A.ink);drawStar(sx,sy,8,'#ffe276');
    }
    if(e.phase!=='aim') return;
    const f=liveFrame(e), cue=escapeCue(e), width=cue.length*6+10;
    const x=clamp(e.mark,G.cam.x+width/2+3,G.cam.x+W-width/2-3);
    const y=groundAt(e.mark)-(e.shot==='low'?54:e.shot==='dexp'?110:(e.frames[0].h+22));
    RO(x-width/2,y,width,15,A.ink);text(cue,x,y+3,A.cream,1,'center',null);
    R(x-width/2+2,y+12,(width-4)*clamp((e.clock-(f.snap-AIM))/AIM,0,1),2,A.brass);
  }
  function machineType(photo) {
    return {
      hp:photo?7:4, boss:true, bossName:photo?'PHOTO FINISH':'TICKET PUNCH', contact:'none', make:makeMachine,
      box(e) {
        const x=photo?e.x:e.x+18;
        return {x:x-15,y:e.y-(photo?43:46),w:31,h:photo?38:41};
      },
      update(e) { machineUpdate(e,photo); },
      shield(e) {
        if(e.phase!=='open') return 0;
        const r=ring(e)+1;            // the ring this shot makes
        chime(e.max-e.hp); sparks(e.x,e.y-24,10,A.brass); setPhase(e,'reset');
        if(e.hp>1) {
          // One heart per act or mini-boss: after the punch's second hole, at the end of the camera's acts 1 and 2.
          if(photo?(r===3||r===5):r===2) dropItem('heart',e.x-32,e.y-26,-1);
          if(photo && r!==3 && r!==5) startPrints(e,actOf(r-1)===2);
          if(photo && r===5) startPrints(e,true);
        }
        Derby.remember(e); return 1;
      },
      draw(e) {
        paintGlintPieces(e,()=>photo?A.camera(e):A.punch(e));
        if(photo) drawWaves(e);
        if(e.phase==='feed') {
          const x=e.x+e.rollDir*28;
          A.ticketRoll(x,e.y-47,e.rollDir,e.clock/10);
          text(e.rollDir<0?'<<<':'>>>',x+e.rollDir*30,e.y-45,A.brass,1,'center');
          if(e.shot==='return') {
            const ex=e.rollDir<0?G.cam.x+22:G.cam.x+W-22, ey=groundAt(ex)-30;
            RO(ex-16,ey-2,32,13,A.ink);text(e.rollDir<0?'>>>':'<<<',ex,ey+1,A.brass,1,'center',null);
          }
        }
        if(e.phase==='aim' || e.phase==='cheese') drawFrames(e);
        if(e.phase==='act') {
          const n=photoAct(e), y=e.y-128;
          RO(e.x-30,y,60,15,A.ink);text('ACT '+n+'!',e.x,y+3,A.brass,1,'center',null);
        }
        if(e.phase==='open') {
          const x=photo?e.x:e.x+18, y=e.y-51;
          RO(x-19,y,38,12,A.ink);text('RING!',x,y+3,A.cream,1,'center',null);
          A.shape([[x-4,y+12],[x+4,y+12],[x,y+16]],A.brass);
        }
      },
      onKill(e) {
        addScore(photo?2400:1000,e.x,e.y-94); debris(e.x,e.y-70,13,A.brass);
        if(photo) Derby.photoTaken(); else Derby.punchCleared();
      }
    };
  }
  ENEMY_TYPES.ticketPunch=machineType(false);
  ENEMY_TYPES.photoFinish=machineType(true);
  return {chime,hint,photoAct};
})();
