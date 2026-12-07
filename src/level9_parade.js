'use strict';
// A hatchling pilots a paddle float down the home straight. Its roof is a normal one-way platform.
const DerbyParade = (() => {
  const A = DerbyArt;
  const launch = 5740+DerbyTunnel.length, dock = launch+430;
  const deck = { x: launch, y: 198, w: 108 };
  const balloons = [
    {x: launch+116, height: 58, color: A.red},
    {x: launch+300, height: 68, color: A.teal},
    {x: launch+468, height: 63, color: '#765095'}
  ];
  let pennants = new Set(), wheel = 0;

  function load(cp) {
    if (!G.continues) pennants = new Set();
    for(const b of balloons) {b.trackX=b.x;b.drifting=false;}
    deck.x = clamp(cp - 24, launch, dock);
    deck.y = groundAt(deck.x + deck.w/2) - 33;
    wheel = 0;
  }
  function move() {
    const p = G.p;
    // The following breeze brings missed balloons to the dock. A child who looks back
    // after the camera has passed one can still jump for the same flag, once.
    if(!p.dead && p.x>=dock-65 && p.x<=dock+182) {
      balloons.forEach((b,i)=>{
        if(pennants.has(i))return;
        if(b.x<G.cam.x+26)b.drifting=true;
        if(b.drifting)b.trackX=Math.min(dock+81+i*40,b.trackX+3.4);
      });
    }
    if (p.dead || p.x < launch - 40 || deck.x >= dock) return;
    const aboard = p.onPlat === deck;
    // The pilot waits if we trail behind. A passenger may let go of Right and enjoy the ride.
    const speed = aboard ? 1.27 : clamp((p.x - deck.x + 30)/40, 0, 1.8);
    const dx = Math.min(dock - deck.x, speed);
    if (!dx) return;
    const oldY = deck.y;
    deck.x += dx;
    deck.y = groundAt(deck.x + deck.w/2) - 33 + Math.sin(deck.x/21)*1.5;
    wheel += dx/12;
    if (aboard) { p.x += dx; p.y += deck.y - oldY; }
  }
  function flagY(b,i) {
    return groundAt(b.trackX) - b.height + Math.sin(G.time/24+i)*3;
  }
  function collect() {
    const p = G.p;
    if (p.dead || p.onGround || p.x < launch || p.x > dock+182) return;
    balloons.forEach((b,i)=>{
      if (pennants.has(i) || Math.abs(p.x-b.trackX)>16 || Math.abs((p.y-16)-flagY(b,i))>14) return;
      pennants.add(i);
      DerbyMachines.chime(i);
      sparks(b.trackX,flagY(b,i),7,A.cream);
      addScore(pennants.size===3?450:150,b.trackX,flagY(b,i)-22);
      G.texts.push({x:b.trackX,y:flagY(b,i)-9,s:pennants.size===3?'GRAND MARSHAL!':'PENNANT '+pennants.size+'/3',t:76,c:A.cream});
    });
  }
  function pennant(x,y,color) {
    A.line(x,y-7,x,y+9,2,A.ink);
    A.shape([[x+1,y-7],[x+16,y-5],[x+12,y-1],[x+16,y+2],[x+1,y+3]],A.ink);
    A.shape([[x+2,y-5],[x+12,y-4],[x+8,y-1],[x+12,y],[x+2,y+1]],color);
    R(x+3,y-4,2,4,A.cream);
  }
  function drawBalloons(cx) {
    balloons.forEach((b,i)=>{
      if (pennants.has(i) || b.trackX<cx-32 || b.trackX>cx+W+30) return;
      const y=flagY(b,i), sway=Math.sin(G.time/28+i)*3;
      const x=b.trackX+sway;
      A.line(x,y-21,b.trackX,y-3,1,A.ink);
      A.shape([[x-8,y-33],[x-4,y-39],[x+4,y-39],[x+8,y-34],[x+8,y-29],[x,y-19],[x-7,y-28]],A.ink);
      A.shape([[x-6,y-33],[x-3,y-37],[x+3,y-37],[x+6,y-33],[x+6,y-29],[x,y-22],[x-5,y-29]],b.color);
      R(x-4,y-34,2,5,A.cream);
      pennant(b.trackX-6,y,b.color);
    });
  }
  function drawFloat() {
    const x=Math.round(deck.x), y=Math.round(deck.y);
    ctx.save();ctx.translate(x,y);
    // Painted wake and a varnished hull, with the working paddle on the bank-facing side.
    for(let i=0;i<5;i++){
      const aft=(wheel*7+i*9)%40;
      R(-7-aft,27+(i%3)*2,6+i,1,i%2?A.mint:'#90bfd1');
    }
    A.shape([[-16,7],[106,7],[123,1],[117,18],[101,29],[13,29],[-8,21]],A.ink);
    A.shape([[-12,10],[106,10],[119,5],[112,17],[99,25],[14,25],[-5,19]],A.teal);
    A.line(-5,17,99,19,3,'#69c5af');A.line(8,23,98,23,2,'#174958');
    // The prow is carved into a duck-billed dinosaur looking along the course.
    A.shape([[89,11],[100,1],[103,-11],[109,-20],[122,-20],[124,-15],[134,-13],[134,-7],[122,-6],[115,-9],[111,4],[105,13]],A.ink);
    A.shape([[94,10],[103,0],[106,-11],[111,-17],[120,-18],[121,-12],[131,-11],[131,-9],[122,-8],[114,-12],[108,6],[103,10]],'#e4ad55');
    R(115,-16,3,3,A.ink);R(126,-11,5,1,A.cream);
    for(const wx of [22,77]){
      A.wheel(wx,18,12,wheel);
      for(let j=0;j<6;j++){
        const a=wheel+j*Math.PI/3;
        const tx=wx+Math.cos(a)*10,ty=18+Math.sin(a)*10;
        A.line(tx-Math.sin(a)*3,ty+Math.cos(a)*3,tx+Math.sin(a)*3,ty-Math.cos(a)*3,3,'#d98952');
      }
    }
    RO(0,-1,deck.w,7,A.wood);R(0,-1,deck.w,2,A.cream);
    for(let i=7;i<deck.w;i+=15) R(i,2,2,2,A.brass);
    M8.hatchling(88,-2,1,{v:3,pose:'sit',t:G.time});
    // Each flag moves visibly from its balloon to the parade boat's mast.
    A.line(6,-2,6,-36,3,A.wood);
    A.line(6,-34,49,-29,1,A.cream);
    balloons.forEach((b,i)=>{if(pennants.has(i)) pennant(8+i*14,-27+i,b.color);});
    ctx.restore();
  }
  function draw(cx) {
    if(cx+W<launch-160 || cx>dock+182) return;
    if(deck.x<cx+W+65 && deck.x+145>cx) drawFloat();
    drawBalloons(cx);
  }
  function hint() {
    if(G.p.x<launch-46 || G.p.x>dock+182) return '';
    if(pennants.size===3) return 'ALL THREE FLAGS ABOARD!';
    const p=G.p, overDeck=p.x>=deck.x-12 && p.x<=deck.x+deck.w+12 && p.y<=deck.y+2;
    const count=pennants.size+'/3';
    if(balloons.some((b,i)=>b.drifting&&!pennants.has(i))) return count+'  MISSED FLAGS FLOAT TO THE DOCK!';
    return p.onPlat===deck || overDeck?count+'  LET GO OF RIGHT. Z: JUMP FOR FLAGS':count+'  Z: HOP ON THE PARADE FLOAT';
  }
  return {deck,load,move,collect,draw,hint,count:()=>pennants.size};
})();
