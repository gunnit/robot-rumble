'use strict';
{
const stern = 3708, bow = 3898, deckY = 188, beam = 8;
const decks = [
  {x:stern, y:deckY, w:64, h:beam},
  {x:3844, y:deckY, w:bow-3844, h:beam}
];
const bowDoor = {x:3885, y:deckY+beam, w:9, h:54};
const netBox = o => ({x:o.x-13, y:o.y, w:26, h:groundAt(o.x)-o.y});
L4.nearWreck = x => x >= stern-40 && x <= bow+40;
L4.inHold = p => p.x >= stern+8 && p.x < bowDoor.x && pbox(p).y >= deckY+beam-1;

// Resolve each axis against the face the swimmer actually crossed. Sliding along a
// beam still works while holding a diagonal, including with the wider mini-sub.
function stopAt(p, oldX, oldY, wall) {
  const box = pbox(p), dx = p.x-oldX, dy = p.y-oldY;
  if (box.y-dy < wall.y+wall.h && box.y+box.h-dy > wall.y) {
    if (dx>0 && box.x+box.w-dx <= wall.x && box.x+box.w > wall.x) {
      p.x -= box.x+box.w-wall.x; p.vx=0;
    } else if (dx<0 && box.x-dx >= wall.x+wall.w && box.x < wall.x+wall.w) {
      p.x += wall.x+wall.w-box.x; p.vx=0;
    }
  }
  const moved = pbox(p);
  if (moved.x >= wall.x+wall.w || moved.x+moved.w <= wall.x) return;
  if (dy>0 && moved.y+moved.h-dy <= wall.y && moved.y+moved.h > wall.y) {
    p.y -= moved.y+moved.h-wall.y; p.vy=0;
  } else if (dy<0 && moved.y-dy >= wall.y+wall.h && moved.y < wall.y+wall.h) {
    p.y += wall.y+wall.h-moved.y; p.vy=0;
  }
}
L4.waterObstacles = function(p,oldX,oldY) {
  for (const o of G.props) {
    if (o.dead) continue;
    if (o.k==='kelpnet' && Math.abs(p.x-o.x)<55) {
      const wall=netBox(o);
      if (p.ride.type==='minisub' && overlap(pbox(p),wall)) {
        o.dead=true;
        const y=clamp(p.y-17,o.y+5,groundAt(o.x)-10);
        L4.bubbles(o.x,y,14); sparks(o.x,y,8,'#ffcb71');
        L4SND.play('hatch'); G.shake=Math.max(G.shake,3);
        dropItem('oceanCharge',o.x+20,y+6,0);
        G.texts.push({x:o.x,y:y-24,s:'NET CLEAR!',t:70,c:'#ffdf77'});
      } else stopAt(p,oldX,oldY,wall);
    }
    if (o.k==='wreckwinch' && L4.nearWreck(p.x)) {
      for (const deck of decks) stopAt(p,oldX,oldY,deck);
      if (!o.open) stopAt(p,oldX,oldY,bowDoor);
    }
  }
};

PROP_TYPES.kelpnet = {
  box(){return null;}, hit(){},
  draw(o) {
    if (Math.abs(o.x-G.cam.x-W/2)>W/2+24) return;
    const floor=Math.round(groundAt(o.x)), x=o.x, y=o.y;
    // The drift net hangs slack between two cork floats. The shallow water above is clear.
    ctx.save();ctx.translate(x,y);
    const depth=floor-y;
    ctx.lineWidth=1;
    const strand=(x1,y1,x2,y2,col)=>{
      ctx.strokeStyle=col; ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    };
    for(let row=0;row<depth-9;row+=11) {
      const sway=Math.round(2*Math.sin(row*.06+G.t*.025));
      for(let col=-12;col<12;col+=8) {
        const lx=col+sway, ly=row+4+(col===-4?2:0);
        strand(lx,ly,lx+4,ly+5,'#e3bd86');
        strand(lx+4,ly+5,lx+1,ly+11,'#aa8c69');
        R(lx+3,ly+4,2,2,'#795a43');
      }
    }
    for(const side of [-1,1]){
      const cx=side*14;
      strand(cx,0,side*12,depth-5,'#4d4438'); strand(cx+1,1,side*12+1,depth-6,'#edc691');
      RO(cx-5,-4,11,7,'#c65637'); R(cx-3,-5,7,2,'#f5965d'); R(cx-4,-2,9,2,'#ffebc2');
      RO(cx-6,depth-7,13,6,'#53666d'); R(cx-4,depth-6,8,2,'#99ac9e');
    }
    strand(-14,1,0,5,'#f2cd96');strand(0,5,14,1,'#f2cd96');
    ctx.restore();
  }
};

const dolphin = () => G.pows.find(o=>o.kind==='oceandolphin');
POW_KINDS.oceandolphin.canFree = o => !!o.winchReleased;
POW_KINDS.oceandolphin.run = function(o) {
  // Swim round the bow to meet the diver coming out of the hold, then lead east.
  const age=o.t-64;
  if (o.x < bow+42) {
    o.x+=4;
    if (o.x>bow+12) o.y=Math.min(204,o.y+5);
  } else if (G.p.x >= bow-30 || age>300) {
    const pace = G.p.x+80>o.x ? 2.8 : 1.2;
    o.x+=pace; o.y+=(158+Math.sin(age*.055)*8-o.y)*.04;
  } else o.y+=(204+Math.sin(age*.06)*4-o.y)*.12;
};
L4.hitWaterProp = function(b,o) {
  if (o.k!=='wreckwinch') { hitProp(o,b.dmg,'bullet'); return; }
  if (b.fromHold && !o.open) {
    o.open=true;
    const friend=dolphin();
    if (friend) {
      const reward=friend.item;
      friend.item=null; friend.winchReleased=true; freePow(friend);
      // review 2026-12: the pearl is the prize after the INK CAPTAIN (lock 4000), not the weapon that ended him in 3 s
      if (reward) L4.pearlDue=reward;
    }
    sparks(o.x,o.y,8,'#ffe184'); L4SND.play('hatch');
    G.texts.push({x:o.x,y:o.y-25,s:'HATCH OPEN!',t:75,c:'#ffdc70'});
  } else Snd.clank();
  if (b.oceanTorpedo) L4.pulse(b.x,b.y,42,8);
};

PROP_TYPES.wreckwinch = {
  box:o=>o.open?null:{x:o.x-16,y:o.y-19,w:40,h:36}, hit(){},
  draw(o) {
    if (bow<G.cam.x-10 || stern>G.cam.x+W+10) return;
    // Cutaway cargo hold. The open stern and broken deck are the two entrances.
    const bottom=244, ceiling=deckY+beam;
    R(stern,ceiling,bow-stern,bottom-ceiling,'#102a36');
    R(stern,ceiling,bow-stern,7,'#101f2a');
    for(let i=0;i<6;i++) {
      const y=ceiling+4+i*7;
      R(stern+1,y,bow-stern-2,1,'#2c4449');
      for(let x=stern+6+(i%3)*15;x<bow-8;x+=47) {
        R(x,y,1,6,'#0e242d');R(x+3,y+2,2,1,'#4c5852');
      }
    }
    for(let x=stern+10;x<bow-2;x+=27){
      R(x,ceiling+3,4,bottom-ceiling-3,'#20343a'); R(x,ceiling+3,1,bottom-ceiling-3,'#53716a');
      R(x-3,bottom-5,9,3,'#435655');
    }
    for(let i=0;i<6;i++){
      R(stern+i*2,ceiling+i,4,8-i,'#78614a');
      R(stern+i*3,bottom-2-i%3,6,2,'#766650');
    }
    for(let x=stern+3;x<bow;x+=13) R(x,bottom-2,11,2,'#5e5446');
    // Light from the missing deck section falls inside the hold.
    ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#73cfc9';ctx.beginPath();
    ctx.moveTo(3772,deckY);ctx.lineTo(3844,deckY);ctx.lineTo(3823,bottom);ctx.lineTo(3748,bottom);ctx.fill();ctx.restore();
    for(const d of decks) {
      RO(d.x,d.y,d.w,beam,'#704e38');R(d.x+1,d.y+1,d.w-2,2,'#ba9366');
      for(let x=d.x+5;x<d.x+d.w-2;x+=13)R(x,d.y+4,2,2,'#392b2c');
    }
    // Rope from the mast to the winch via a turning block under the bow deck.
    ctx.strokeStyle='#c19b69';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(3858,95);
    ctx.lineTo(o.x,deckY-3);ctx.lineTo(o.x,o.y-8);ctx.stroke();
    if (!o.open) {
      RO(bowDoor.x,ceiling,bowDoor.w,bottom-ceiling,'#815f45');
      for(let y=ceiling+4;y<bottom;y+=9)R(bowDoor.x+1,y,bowDoor.w-2,2,'#b49a74');
    } else RO(bowDoor.x,ceiling,9,5,'#84775f');
    // Bolt-down frame, rope drum and a round brass crank with a white handle.
    RO(o.x-14,o.y+7,27,5,'#586b71');R(o.x-12,o.y+7,22,1,'#adc0aa');
    RO(o.x-9,o.y-7,15,12,'#706451');
    for(let dx=-7;dx<4;dx+=3) R(o.x+dx,o.y-6,2,10,'#c2af7e');
    const rim=o.open?'#86b7ae':'#ffb84e';
    ctx.fillStyle='#182a31';circ(o.x+4,o.y-1,10);
    ctx.fillStyle=rim;circ(o.x+4,o.y-1,8);
    ctx.fillStyle='#524635';circ(o.x+4,o.y-1,6);
    R(o.x-3,o.y-2,15,2,rim);R(o.x+3,o.y-8,2,15,rim);
    R(o.x+2,o.y-3,4,4,'#fff0b0');
    RO(o.x+8,o.y-8,5,3,o.open?'#73afa7':'#ffffff');
  }
};

L4.rescueHint = function() {
  const p=G.p;
  if (!p || p.dead) return '';
  const fish=G.pows.find(o=>o.kind==='oceanfish' && o.state==='tied');
  if (fish && Math.abs(p.x-fish.x)<220) return 'DIVE TO THE FISH   X: OPEN CAGE';
  const net=G.props.find(o=>o.k==='kelpnet' && !o.dead);
  if (net && p.x>net.x-185 && p.x<net.x+38) return p.ride?.type==='minisub'?'DRIVE THROUGH THE NET':'SWIM OVER THE NET';
  const boss=G.enemies.find(e=>e.type==='megaoctopus'&&!e.dead&&!e.dying);
  if (boss) return 'AIM AT THE GLASS DOME: x2';
  const wreck=G.props.find(o=>o.k==='wreckwinch');
  if (wreck && p.x>stern-128 && p.x<bow+125) {
    if (wreck.open) return dolphin()?'FOLLOW THE DOLPHIN':'';
    if (L4.inHold(p)) return 'X: SHOOT THE GOLD WINCH';
    return 'DIVE INTO THE WRECK TO FREE THE DOLPHIN';
  }
  return '';
};
}
