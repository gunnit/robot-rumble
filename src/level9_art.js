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
  function wheel(x, y, radius, turn) {
    disk(x, y, radius, ink); disk(x, y, radius - 2, '#87765c');
    for (let k = 0; k < 3; k++) {
      const a = turn + k * Math.PI * 2 / 3;
      line(x, y, x + Math.cos(a) * (radius-3), y + Math.sin(a) * (radius-3), 2, cream);
    }
    disk(x, y, 2, brass);
  }
  function egg(x, y, cracked, tilt = 0, peek = false) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (tilt) ctx.rotate(tilt);
    shape([[-12,0],[-15,-7],[-13,-17],[-7,-28],[-2,-31],[5,-29],[12,-19],[16,-8],[13,0]], ink);
    shape([[-10,-2],[-12,-8],[-10,-17],[-4,-27],[1,-28],[6,-24],[12,-13],[12,-4]], '#a2cf9a');
    shape([[-8,-5],[-10,-10],[-7,-18],[-2,-26],[2,-25],[8,-15],[8,-6]], '#f6e8aa');
    for (const [a,b] of [[-5,-16],[2,-10],[3,-22]]) R(a,b,3,3,teal);
    if (cracked) { line(-8,-16,-2,-12,2,ink); line(-2,-12,1,-17,2,ink); line(1,-17,6,-13,2,ink); }
    if (peek) { R(-5,-15,3,3,ink); R(1,-16,3,3,ink); R(-4,-15,1,1,cream); R(2,-16,1,1,cream); }
    ctx.restore();
  }
  function cart(x, y, spin, hatch = 0, stir = 0) {
    wheel(x-15,y-4,6,spin); wheel(x+15,y-4,6,spin);
    // stir 0..1: now and then the egg rocks in its cup and hops; near the end a crack opens and two eyes look out
    const fit = stir > 0 && !hatch && G.t % 150 < 24 + stir * 30, k = fit ? Math.sin(G.t / 3) : 0;
    if (hatch < 75) egg(x, y-18-(hatch ? Math.abs(Math.sin(hatch/5))*3 : Math.abs(k)*stir*3), hatch > 20 || stir >= 0.6,
      k*stir*0.2, stir >= 1 && G.t % 300 < 150);
    else shape([[x-12,y-22],[x-14,y-34],[x-8,y-30],[x-4,y-35],[x,y-29],[x+5,y-34],[x+10,y-29],[x+14,y-34],[x+12,y-22]], cream);
    shape([[x-26,y-25],[x+26,y-25],[x+20,y-9],[x-18,y-9]], ink);
    shape([[x-23,y-23],[x+22,y-23],[x+18,y-12],[x-16,y-12]], red);
    R(x-26,y-26,52,4,brass); R(x-14,y-14,28,2,'#963c46'); RO(x-5,y-23,10,12,cream);
    text('1',x,y-21,ink,1,'center',null);
  }
  function bell(x,y,swing=0) {
    ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.rotate(Math.sin(swing)*0.18);
    shape([[-13,5],[-8,-1],[-7,-10],[-2,-14],[4,-14],[8,-10],[9,-1],[13,5]],ink);
    shape([[-10,3],[-6,-2],[-5,-9],[-1,-12],[3,-11],[6,-7],[6,-2],[10,3]],brass);
    R(-4,-9,3,8,cream); R(-12,3,24,2,cream); disk(0,7,3,brass); ctx.restore();
  }
  function key(x,y,t) {
    line(x,y,x+12,y-7,4,brass);
    const spread=2+Math.abs(Math.sin(t/12))*4;
    for(const dir of [-1,1]) { disk(x+13+dir*3,y-9+dir*spread,5,ink); disk(x+13+dir*3,y-9+dir*spread,3,brass); }
  }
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
      RO(x-12,y-11,24,18,'#36515a');R(x-9,y-9,18,2,'#90b8a7');
      for(let i=0;i<3;i++) R(x-7+i*6,y-2,3,2,brass);
    }
  }
  function ticketRoll(x,y,dir,turn) {
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir,1);
    shape([[-25,7],[-13,3],[-5,4],[-5,10],[-15,9],[-26,13]],ink);
    line(-24,10,-7,6,3,cream);disk(0,0,14,ink);disk(0,0,12,red);disk(0,0,9,cream);
    ctx.rotate(turn);line(-7,-3,6,4,2,wood);disk(0,0,4,brass);disk(0,0,2,ink);
    ctx.restore();
  }
  function camera(e) {
    const x=e.x, y=e.y, active=e.phase==='open', tall=e.max-e.hp>=5?20:0;
    const bob=(e.phase==='walk'? Math.sin(e.t/5)*3 : 0)-tall;
    ctx.save();ctx.translate(x,y);
    for(const side of [-1,1]) {
      const dx=side*30, step=e.phase==='walk'?Math.sin(e.t/5+side)*8:0;
      line(side*15,-48+bob,dx,-23,8,ink); line(dx,-23,dx+step,-4,7,ink);
      line(side*15,-48+bob,dx,-23,4,brass); line(dx,-23,dx+step,-4,3,'#cfbe93');
      RO(dx-10+step,-5,18,5,teal); disk(dx,-23,4,teal);
    }
    ctx.translate(0,bob); RO(-35,-92,71,45,teal); R(-32,-89,65,6,'#80c6a9');
    // Three film windows fill as the exposures are taken.
    for(let i=0;i<e.max;i++) {
      RO(1+i*5,-83,5,10,'#174958');
      R(2+i*5,-81,3,6,i<e.max-e.hp?cream:'#417572');
    }
    for(let i=0;i<3;i++)R(12,-68+i*4,15,2,'#184f56');
    wheel(-16,-98,12,e.t/12); wheel(14,-98,12,e.t/12); key(35,-67,e.t);
    disk(-29,-68,20,ink); disk(-29,-68,17,brass); disk(-29,-68,13,'#264456');
    disk(-29,-68,active?3:9,active?ink:mint); R(-34,-74,4,4,cream);
    if(e.phase==='aim') {
      const gap=Math.max(1,Math.round(9-7*(e.clock%72)/72));
      for(const side of [-1,1]) {
        const dx=-29+side*(gap+4);
        line(dx,-76,dx-side*4,-61,3,'#477478');
      }
    }
    // The operator leans out of the dark cloth to wind the next exposure.
    const head=e.phase==='reset'?2:0;
    shape([[3,-92],[8,-103],[23,-105],[29,-98],[40,-87],[21,-91]],'#433653');
    R(10,-100+head,14,9,'#a5cf95');R(7,-96+head,9,5,'#c7e4a6');
    R(13,-98+head,3,3,ink);R(13,-98+head,1,1,cream);
    line(7,-102,23,-104,3,red);
    const extend=e.phase==='aim'?Math.min(11,e.clock/5):2;
    for(let i=0;i<extend;i+=3) R(-44-i,-76,3,15,i%2?ink:'#5c777c');
    RO(-46-extend,-78,5,19,brass);
    R(-12,-47,24,4,ink);R(-10,-47,20,1,cream);
    ctx.restore();
    line(x,y-43-tall,x,y-28,3,ink);bellDoor(x,y-22,e);
  }
  function punch(e) {
    const x=e.x,y=e.y,jaw=x-48,bed=groundAt(jaw);
    const lift=e.phase==='aim'&&e.shot==='stamp'&&e.clock>=66?Math.max(0,40-(e.clock-66)*7):
      e.phase==='open'&&e.shot==='stamp'?Math.min(40,e.clock*3):40;
    // Wheels and a counterweight carry the overhanging die clear of the player.
    for(const dx of [-13,25]) wheel(x+dx,y-6,8,e.x/7);
    RO(x-23,y-21,58,12,teal);R(x-17,y-18,44,2,mint);
    RO(x+14,y-90,12,71,'#446676');R(x+18,y-87,3,59,'#9cc8b6');
    line(x+15,y-59,jaw+7,y-87,8,ink);line(x+15,y-59,jaw+7,y-87,4,teal);
    RO(jaw-16,y-95,89,9,teal);R(jaw-13,y-94,82,2,mint);
    RO(jaw-6,y-85,12,Math.max(4,bed-lift-19-(y-85)),'#a4b8aa');
    RO(jaw-27,bed-lift-15,54,13,red);
    for(let j=0;j<5;j++)line(jaw-23+j*9,bed-lift-5,jaw-17+j*9,bed-lift-13,3,brass);
    RO(jaw-34,bed-4,66,5,cream);
    for(let j=0;j<7;j++)R(jaw-29+j*9,bed-3,1,2,wood);
    // The ticket on its chest has four numbered holes, punched one by one.
    RO(x-12,y-86,43,35,teal);R(x-9,y-82,37,8,'#193946');
    for(const dx of [-4,16]) R(x+dx,y-80,5,e.phase==='aim'&&e.clock>=72?1:4,cream);
    shape([[x-17,y-88],[x-8,y-99],[x+19,y-102],[x+30,y-91],[x+33,y-87]],ink);
    line(x-16,y-88,x+29,y-89,3,brass);disk(x+7,y-96,3,brass);
    RO(x-11,y-70,42,16,cream);R(x-9,y-56,38,1,wood);
    for(let i=0;i<4;i++){
      const tx=x-6+i*10;
      if(i<e.max-e.hp) disk(tx+2,y-62,3,ink);
      else text(String(i+1),tx+2,y-66,wood,1,'center',null);
    }
    key(x+27,y-70,e.t);bellDoor(x+18,y-25,e);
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
