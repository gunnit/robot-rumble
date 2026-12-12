// Keyboard pilot for Mission 12's branching streets. The common bot fights every enemy.
// Inside the six doors, use only the ordinary controls a player has, never move the hero directly.
const arrows=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
function steer(keys,x,y){
  if(Math.abs(x-y)>1.3)keys[x<y?'ArrowRight':'ArrowLeft']=true;
}
export function sideKeys(r,keys){
  const k={};
  if(r.won)return k;
  if(r.id===0||r.id===3){
    const a=r.items.find(a=>!a.gone&&a.x>r.x-16);
    if(!a)return k;
    const dest=a.storm?(a.y<135?188:78):a.y;
    if(r.id===0){
      if(Math.abs(dest-r.y)>4)k[dest<r.y?'ArrowUp':'ArrowDown']=true;
    }else if(r.y+r.vy*7>dest)k.KeyZ=true;
  }else if(r.id===2){
    if(!r.show&&!r.ouch&&r.t%13===0)k[arrows[r.seq[r.at]]]=true;
  }else if(r.id===4){
    if(r.t%19)return k;
    const mirror=r.mirrors[r.at];
    if(mirror.slash!==[true,true,false,false,true,true][r.at])k.KeyX=true;
    else k[arrows[[1,2,3,2,1,1][r.at]]]=true;
  }else{
    const j=r.land;
    if(j==null){
      // Carry the takeoff direction through the jump. Stop at a platform centre.
      const to=r.steps.find(a=>a.i===keys.goal);
      if(to)steer(k,r.x,to.x);
      return k;
    }
    const a=r.steps[j],b=r.steps[j+1];
    if(a.prize||!b){steer(k,r.x,a.x);return k;}
    const direction=Math.sign(b.x-a.x);
    const start=j===0?94:a.x+direction*(a.w/2-5);
    steer(k,r.x,start);
    if(Math.abs(r.x-start)<2.6&&!keys.KeyZ){
      if((j===1&&r.id===1&&r.t%240>174)||(r.ouch>0))return k;
      k.KeyZ=true;keys.goal=j+1;
    }
  }
  return k;
}
export function makeParadePilot(m,G,keys,mode){
  const local={};
  return (want,p)=>{
    const r=m.s.room;
    if(r){
      local.KeyZ=keys.KeyZ;
      Object.assign(want,sideKeys(r,local));return true;
    }
    const d=m.district();
    if(!d||p.dead||G.intro)return false;
    const order=mode==='reverse'?[1,0]:mode==='second'?[1]:mode==='first'?[0]:[0,1];
    const door=order.map(i=>d.doors[i]).find(o=>!G.freed.has(o.id));
    if(!door)return false;
    if(Math.abs(door.x-p.x)<29&&!p.kb){
      if(!keys.Enter)want.Enter=true;
      return true;
    }
    if(door.x<p.x&&!G.enemies.some(e=>e.active&&!e.dead&&Math.abs(e.x-p.x)<240)){
      want.ArrowLeft=true;return true;
    }
    return false;
  };
}
