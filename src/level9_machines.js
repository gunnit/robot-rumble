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
  function stripe(x,y,w,h) {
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
    e.x=e.lock.at+344; e.y=groundAt(e.x); e.mark=e.x; e.wave=null; setPhase(e,'walk');
  }
  // The press first lowers its jaw, then sends a roll of tickets down the track.
  ENEMY_TYPES.derbyTicketRoll = {
    hp:2, contact:'none', box:e=>({x:e.x-12,y:e.y-27,w:24,h:27}),
    make(e,s) { e.dir=s.dir;e.y=groundAt(e.x)-34;e.vy=-1.9;e.airborne=true; },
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
      } else if(e.x<G.cam.x-15 || e.x>G.cam.x+W+15) e.dead=true;
    },
    draw(e) {
      if(e.airborne) R(e.x-9,groundAt(e.x)-1,18,2,A.wood);
      A.ticketRoll(e.x,e.y-13,e.dir,e.t/5);
    },
    onKill(e) { debris(e.x,e.y-14,7,A.cream); chime(0); }
  };
  function frameShot(e,photo) {
    e.shot=photo?['low','double','portrait'][e.hp-1]:'stamp';
    const at=e.lock.at;
    e.mark=photo?clamp(G.p.x,at+36,at+293):e.x-48;
    if(e.shot==='double') e.mark=clamp(e.mark+(e.mark<at+155?52:-52),at+62,at+242);
    const offsets=e.shot==='double'?[-62,62]:[0];
    const w={stamp:58,portrait:66,double:58,low:124}[e.shot];
    const h={stamp:47,portrait:80,double:80,low:11}[e.shot];
    e.frames=offsets.map(dx=>({x:e.mark+dx,w,h}));
  }
  function escapeCue(e) {
    if(e.shot==='double') {
      if(Math.abs(G.p.x-e.mark)<=26) return 'HOLD HERE';
      return G.p.x>e.mark?'< TO THE STAR':'TO THE STAR >';
    }
    if(e.shot==='low') return e.clock>=61 || e.phase==='strike'?'JUMP!':'LOW SHOT';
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
    if(e.phase==='feed') return 'TICKET ROLL COMING!';
    if(e.phase==='roll') return 'Z: JUMP THE ROLL   X: BREAK IT';
    if(e.wave && !e.wave.passed) return e.wave.cued?'JUMP!':'PRINT COMING';
    if(e.phase==='aim'||e.phase==='strike') {
      if(e.shot==='double') return 'STAND ON THE STAR BETWEEN THE FRAMES';
      if(e.shot==='low') return 'LOW SHOT: JUMP AT THE BEEP!';
      return e.shot==='portrait'?'LEAVE THE CHALK FRAME':'LURE THE STAMP. STEP ASIDE!';
    }
    return e.type==='photoFinish'?'WATCH THE LENS':e.hp===1?'WATCH THE TICKET REEL':'WATCH THE STAMP';
  }
  function startWave(e) {
    const dir=G.p.x<e.x?-1:1;
    e.wave={x:e.x,dir,age:0,cued:false,passed:false,shot:e.shot};
  }
  function updateWave(e) {
    const w=e.wave;
    if(!w) return;
    w.age++;
    const feed=48,speed=2.5,p=G.p;
    if(w.age>feed) w.x+=w.dir*speed;
    const gap=(p.x-w.x)*w.dir;
    const closing=Math.max(0.5,speed-p.vx*w.dir);
    const arrival=Math.max(0,feed-w.age)+(gap-8)/closing;
    if(!w.passed && !w.cued && gap>=0 && arrival<=17) {
      w.cued=true;Snd.tone('triangle',784,988,0.12,0.11);
    }
    if(!w.passed && w.age>feed && gap<=8) {
      w.passed=true;
      if(gap>=-12 && !p.dead && p.y>groundAt(p.x)-9) hurtPlayer();
    }
    if(w.age>260 || w.x<G.cam.x-20 || w.x>G.cam.x+W+20) e.wave=null;
  }
  function drawWave(e) {
    const w=e.wave;
    if(!w) return;
    const y=groundAt(w.x), fed=Math.min(1,w.age/48);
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
  function openBell(e) { setPhase(e,'open');chime(0); }
  function machineUpdate(e,photo) {
    if(e.dying) return;
    e.clock++;
    if(photo) updateWave(e);
    if(e.phase==='walk') {
      const at=e.lock.at;
      let dest=at+[378,328,348][e.hp-1];
      if(!photo) {
        if(e.clock===1) e.feedSide=G.p.x<at+225?1:-1;
        dest=e.hp===2?clamp(G.p.x+48,at+60,at+414):at+(e.feedSide>0?362:91);
      }
      e.x+=clamp(dest-e.x,-2.4,2.4);e.y=groundAt(e.x);
      if(e.clock>=95) {
        if(!photo && e.hp===1) {
          e.rollDir=G.p.x<e.x?-1:1;e.shot='roll';setPhase(e,'feed');chime(0);return;
        }
        frameShot(e,photo);
        setPhase(e,'aim'); Snd.tone('triangle',392,523,0.15,0.11);
      }
    } else if(e.phase==='aim') {
      if(e.clock===36) Snd.tone('triangle',523,659,0.1,0.09);
      if(e.clock===61 && e.shot==='low') Snd.tone('sine',880,1046,0.13,0.14);
      if(e.clock>=72) { setPhase(e,'strike'); Snd.noise(0.12,0.1,photo?1100:360); }
    } else if(e.phase==='strike') {
      if(e.clock===6) {
        const p=G.p;
        const hit=e.frames.some(f=>Math.abs(p.x-f.x)<f.w/2-2 && p.y>groundAt(f.x)-f.h+2);
        if(hit && !p.dead) hurtPlayer();
        for(const f of e.frames) debris(f.x,groundAt(f.x)-3,5,photo?A.cream:A.wood);
      }
      if(e.clock>=18) openBell(e);
    } else if(e.phase==='feed' && e.clock>=70) {
      e.spool=makeEnemy({t:'derbyTicketRoll',x:e.x+e.rollDir*22,dir:e.rollDir});
      G.enemies.push(e.spool);setPhase(e,'roll');Snd.tone('triangle',392,196,0.22,0.09);
    } else if(e.phase==='roll' && e.spool.dead) {
      e.spool=null;openBell(e);
    } else if(e.phase==='open' && e.clock>190) setPhase(e,'walk');
    else if(e.phase==='reset' && e.clock>62 && (!e.wave || e.wave.passed)) setPhase(e,'walk');
  }
  function machineType(photo) {
    return {
      hp:photo?3:2, boss:true, bossName:photo?'PHOTO FINISH':'TICKET PUNCH', contact:'none', make:makeMachine,
      box(e) {
        const x=photo?e.x:e.x+18;
        return {x:x-15,y:e.y-(photo?43:46),w:31,h:photo?38:41};
      },
      update(e) { machineUpdate(e,photo); },
      shield(e) {
        if(e.phase!=='open') return 0;
        chime(e.max-e.hp); sparks(e.x,e.y-24,10,A.brass); setPhase(e,'reset');
        if(e.hp>1) {
          dropItem('heart',e.x-32,e.y-26,-1);
          if(photo) startWave(e);
        }
        Derby.remember(e); return 1;
      },
      draw(e) {
        paintGlintPieces(e,()=>photo?A.camera(e):A.punch(e));
        if(photo) drawWave(e);
        if(e.phase==='feed') {
          const x=e.x+e.rollDir*28;
          A.ticketRoll(x,e.y-47,e.rollDir,e.clock/10);
          text(e.rollDir<0?'<<<':'>>>',x+e.rollDir*30,e.y-45,A.brass,1,'center');
        }
        if(e.phase==='aim' || e.phase==='strike') {
          for(const f of e.frames) stripe(f.x,groundAt(f.x),f.w,f.h);
          if(e.shot==='double') {
            const x=e.mark,y=groundAt(x);
            RO(x-25,y-5,50,5,A.teal);
            for(const side of [-1,1]) {
              const edge=x+side*24;
              A.line(edge,y-4,edge,y-19,4,A.ink);A.line(edge,y-5,edge,y-18,2,A.mint);
            }
            drawStar(x,y-15,11,A.ink);drawStar(x,y-15,8,'#ffe276');
          }
          const cue=escapeCue(e), width=cue.length*6+10;
          const x=clamp(e.mark,G.cam.x+width/2+3,G.cam.x+W-width/2-3);
          const y=groundAt(e.mark)-(e.shot==='low'?54:e.frames[0].h+22);
          RO(x-width/2,y,width,15,A.ink);text(cue,x,y+3,A.cream,1,'center',null);
          if(e.phase==='aim') R(x-width/2+2,y+12,(width-4)*e.clock/72,2,A.brass);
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
  return {chime,hint};
})();
