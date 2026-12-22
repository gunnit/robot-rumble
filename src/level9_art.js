'use strict';
// Paint the wind-up derby on top of the original valley. All positions are feet or axle positions in world space.
const DerbyArt = (() => {
  const ink = '#202534', wood = '#663e35', brass = '#efaa44', cream = '#fff0bd';
  const red = '#d34c47', teal = '#277c7c', mint = '#a4edcf';
  function line(x, y, u, v, width, colour) {
    ctx.beginPath(); ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.moveTo(Math.round(x), Math.round(y)); ctx.lineTo(Math.round(u), Math.round(v)); ctx.stroke();
  }
  function shape(points, colour) {
    ctx.beginPath(); ctx.fillStyle = colour;
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill();
  }
  function disk(x, y, r, colour) {
    ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // wheel, egg, cart, bell, key, ticket roll and the two machines: the pictures are painted in src/characters_derby.js
  const wheel = (x, y, radius, turn) => CHR.derby.wheel(x, y, radius, turn);
  const egg = (x, y, cracked, tilt = 0, peek = false) => CHR.derby.egg(x, y, cracked, tilt, peek);
  function cart(x, y, spin, hatch = 0, stir = 0) {
    wheel(x-15,y-4,6,spin); wheel(x+15,y-4,6,spin);
    // stir 0..1: now and then the egg rocks in its cup and hops; near the end a crack opens and two eyes look out
    const fit = stir > 0 && !hatch && G.t % 150 < 24 + stir * 30, k = fit ? Math.sin(G.t / 3) : 0;
    if (hatch < 75) egg(x, y-18-(hatch ? Math.abs(Math.sin(hatch/5))*3 : Math.abs(k)*stir*3), hatch > 20 || stir >= 0.6,
      k*stir*0.2, stir >= 1 && G.t % 300 < 150);
    else shape([[x-12,y-22],[x-14,y-34],[x-8,y-30],[x-4,y-35],[x,y-29],[x+5,y-34],[x+10,y-29],[x+14,y-34],[x+12,y-22]], cream);
    CHR.derby.cart(x, y);
  }
  const bell = (x, y, swing = 0) => CHR.derby.bell(x, y, swing);
  const key = (x, y, t) => CHR.derby.key(x, y, t);
  function photograph(x,y,shot) {
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    RO(-13,-12,26,24,cream);R(-10,-9,20,15,'#46888c');
    shape([[-10,4],[-4,-3],[0,2],[5,-5],[10,2],[10,6],[-10,6]],'#32636c');
    if(shot==='low') {
      ctx.save();ctx.scale(0.35,0.35);M8.hatchling(0,14,1,{v:2,pose:'hop',t:4});ctx.restore();
    } else for(const px of shot==='double'?[-5,5]:[0]) {
      ctx.save();ctx.translate(px,5);ctx.scale(0.38,0.38);
      drawHero(HEROES[G.hero],0,0,1,{pose:'idle',aim:'fwd',t:0});ctx.restore();
    }
    R(-7,8,7,1,wood);R(2,8,4,1,wood);ctx.restore();
  }
  function dryingLine(at,count) {
    const y=86;
    for(const x of [at+33,at+170]) {
      RO(x,y-8,5,groundAt(x)-y+8,wood);R(x+1,y-6,1,30,brass);
    }
    line(at+35,y,at+100,y+5,2,ink);line(at+100,y+5,at+172,y,2,ink);
    for(let i=0;i<3;i++) {
      const x=at+61+i*40,cy=y+(i===1?4:2);
      if(i<count) {
        ctx.save();ctx.translate(x,cy);ctx.rotate(Math.sin(G.t/30+i)*0.065);
        photograph(0,13,['portrait','double','low'][i]);ctx.restore();
      }
      RO(x-2,cy-2,4,7,brass);
    }
  }
  function bellDoor(x,y,e) {
    if(e.phase==='open') {
      disk(x,y-16,5,brass);disk(x,y-16,2,ink);
      bell(x,y,e.t/6);
      for(const d of [-1,1]) line(x+d*16,y-10,x+d*20,y-14,2,cream);
    } else {
      CHR.derby.hatch(x,y);
    }
  }
  const ticketRoll = (x, y, dir, turn) => CHR.derby.ticketRoll(x, y, dir, turn);
  function camera(e) { CHR.derby.camera(e); bellDoor(Math.round(e.x),Math.round(e.y)-22,e); }
  function punch(e) {
    const x=Math.round(e.x),y=Math.round(e.y);
    const lift=e.phase==='aim'&&e.shot==='stamp'&&e.clock>=66?Math.max(0,40-(e.clock-66)*7):
      e.phase==='open'&&e.shot==='stamp'?Math.min(40,e.clock*3):40;
    CHR.derby.punch(e,lift);
    // The ticket on its chest has four numbered holes, punched one by one.
    for(let i=0;i<4;i++){
      const tx=x-6+i*10;
      if(i<e.max-e.hp) disk(tx+2,y-62,3,ink);
      else text(String(i+1),tx+2,y-66,wood,1,'center',null);
    }
    bellDoor(x+18,y-25,e);
  }
  function flags(x,y,w) {
    for(let i=0;i<12;i++){
      const a=x+i*w/12, b=x+(i+1)*w/12, h=y+Math.sin(i*Math.PI/12)*9, k=y+Math.sin((i+1)*Math.PI/12)*9;
      line(a,h,b,k,1,ink); shape([[a+2,h+1],[b-2,k+1],[(a+b)/2+Math.sin(G.t/15+i)*2,(h+k)/2+9]],[red,cream,teal][i%3]);
    }
  }
  function sign(x,y,label) {
    const w=label.length*6+12; RO(x-2,y,5,38,wood); RO(x-w/2,y-14,w,16,ink);
    R(x-w/2+2,y-12,w-4,1,brass); text(label,x,y-9,cream,1,'center',null);
  }
  function finish(x,y) {
    for(const xx of [x,x+105]){RO(xx,y-123,7,123,wood);R(xx+2,y-120,2,118,cream);}
    RO(x-4,y-128,121,22,ink);
    for(let i=0;i<23;i++)for(let j=0;j<2;j++) if((i+j)%2===0) R(x-2+i*5,y-127+j*5,5,5,cream);
    text('FINISH',x+55,y-116,brass,1,'center',null);
  }
  function finishGate(x,y,hatch) {
    const up=Math.min(hatch/24,1), tilt=-Math.PI*0.49*up;
    RO(x,y-38,5,38,wood);
    ctx.save();ctx.translate(x+2,y-31);ctx.rotate(tilt);
    RO(-1,-3,28,7,cream);
    for(let i=2;i<26;i+=8) line(i,-2,i+4,2,3,red);
    ctx.restore();disk(x+2,y-31,3,brass);
    RO(x-5,y-50,15,12,ink);
    if(hatch) shape([[x-1,y-48],[x+5,y-44],[x-1,y-41]],mint);
    else R(x-2,y-46,8,3,red);
  }
  function eggCam(cartX,netX) {
    const x=W-91,y=38;
    RO(x,y,82,47,ink);
    R(x+2,y+2,78,33,'#634669');
    shape([[x+2,y+31],[x+20,y+18],[x+34,y+29],[x+54,y+10],[x+80,y+30],[x+80,y+34],[x+2,y+34]],'#b87360');
    ctx.save();ctx.beginPath();ctx.rect(x+2,y+2,78,33);ctx.clip();
    for(let i=0;i<5;i++){
      const px=x+2+i*22-Math.floor(cartX/3)%22;
      line(px,y+28,px,y+36,2,wood);line(px,y+36,px+13,y+28,2,wood);
    }
    line(x,y+27,x+82,y+27,2,cream);
    ctx.translate(x+40,y+27);ctx.scale(0.47,0.47);cart(0,0,cartX/6);ctx.restore();
    text(cartX>=netX-1?'AT THE NET':'EGG CAM  >',x+41,y+37,cream,1,'center',null);
  }
  function pass(x,y) {
    // A cut through the cliff frames the volcanic side in shadow and the lagoon side in sunlight.
    shape([[x-38,-12],[x+54,-12],[x+32,35],[x+41,53],[x+22,85],
      [x+29,109],[x+14,y-70],[x+21,y+12],[x-24,y+12],[x-17,y-80],
      [x-30,104],[x-24,85],[x-42,50]],'#413945');
    shape([[x+19,-12],[x+54,-12],[x+32,35],[x+41,53],[x+22,85],
      [x+29,109],[x+14,y-70],[x+21,y+12],[x+7,y+12],[x+1,121],[x+13,74],[x+5,57]],'#956b55');
    for(const [dy,w] of [[22,25],[63,16],[93,21],[128,12]]) {
      line(x-w,dy,x+3,dy+5,3,'#635061');line(x+8,dy+6,x+w,dy,2,'#d8a56a');
    }
    flags(x-61,y-107,113);sign(x,y-76,'LAGOON');
  }
  function portal(x,lintel,ground,dir) {
    // The mountain closes over the track where the rails go underground, so the cave reads as a tunnel and not a
    // window cut into the sky. dir 1: the outdoors is on the left (the way in); -1: on the right (the way out).
    const P=pts=>pts.map(([dx,y])=>[x+dx*dir,y]);
    shape(P([[-170,ground+14],[-132,ground-42],[-108,122],[-84,62],[-74,-12],[132,-12],[128,6],[92,16],[62,30],
      [42,lintel-12],[30,lintel-2],[12,lintel+4],[-8,lintel+4],[-26,lintel-1],[-40,lintel+12],[-46,ground+14]]),'#3b3140');
    for(const [dx,y,r] of [[-40,30,16],[8,18,13],[60,0,15],[-56,96,11],[-20,lintel-30,12],[24,lintel-40,10],[-90,190,12]]) {
      const cx0=x+dx*dir;
      shape([[cx0-r,y+r*0.4],[cx0-r*0.6,y-r*0.5],[cx0+r*0.3,y-r*0.7],[cx0+r,y],[cx0+r*0.5,y+r*0.6]],'#46394c');
      line(cx0-r*0.6,y-r*0.5,cx0+r*0.3,y-r*0.7,1,'#6a5468');
    }
    // the lava-lit face on the outdoor side
    shape(P([[-170,ground+14],[-132,ground-42],[-108,122],[-84,62],[-74,-12],[-58,-12],[-68,62],[-92,124],
      [-116,ground-40],[-150,ground+14]]),'#8a5648');
    for(const [dx,y,w] of [[-96,96,26],[-80,40,22],[-118,170,30],[-30,22,40],[30,4,44]])
      line(x+dx*dir,y,x+(dx+w)*dir,y+5,2,'#57465a');
    // the arch's stones over the rails
    for(let k=0;k<7;k++) {
      const dx=-36+k*12, ky=lintel+5-Math.round(Math.abs(dx-3)*0.16);
      const kx=Math.round(x+dx*dir)-4;
      R(kx,ky-8,9,9,'#5a4655');R(kx+1,ky-8,7,2,'#8f7576');R(kx,ky,9,1,'#241d2b');
    }
  }
  return {line,shape,disk,wheel,egg,cart,bell,key,camera,punch,photograph,dryingLine,ticketRoll,flags,sign,finish,finishGate,eggCam,pass,portal,ink,wood,brass,cream,red,teal,mint};
})();
