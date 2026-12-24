// A player for Mission 13 (the harness bot cannot climb, swing or fly). It presses the same keys a child has.
//   dodge 0  walks, climbs and fires, never gets out of the way (the comparison number of the other missions)
//   dodge 1  answers the warnings: jumps waves and rolls, leaves rings and dotted lines, uses the bells and the hand
// play(e, { hero, dodge, doors:[0..3], from, max, lives, watch(frame) }) returns what happened.
// DIFF=legend node tools/m13/pilot.mjs [seed] [dodge] [doors e.g. 0123] [from]
import {boot} from '../mission4/runtime.mjs';
import {fileURLToPath} from 'node:url';
const ROUTE=[0,1,'w0',2,4,5,'w1',6,7,8,'w2',9,11,12,'w3',13,14];
export function play(e,o={}){
  const {hero=0,dodge=0,doors=[0,1,2,3],from=0,max=60*60*14,watch,seed=1}=o,g=e.get;
  let rs=seed*7919,idle=0; const rnd=()=>{rs=(rs*16807+11)%2147483647;return rs/2147483647;};   // a child's small pauses, from the seed
  if(o.diff){const D=g('DIFF');D.set(D.byId(o.diff));}   // explorer, hero or legend; without it: the mission as tuned
  if(!o.keep)g('devStart')({level:13,x:from||100,hero,god:false,diff:o.diff||null});
  const G=g('G'),L=g('L13'),S=L.s,keys=g('keys'),pressed=g('pressed');
  const r={frames:0,hits:[0,0,0,0,0,0],time:[0,0,0,0,0,0],deaths:0,continues:0,by:{},state:'',door:[]};
  let want=0,leg=0,last=null,air=0,zWas=false,fireWas=false,stuck=0,lx=0,ly=0,jumpFor=0;
  const near=(a,b,d)=>Math.abs(a-b)<d;
  const threat=p=>{                                   // what is about to hit him, and from where
    for(const b of G.eb){ if(b.still)continue; const dx=b.x-p.x; if(b.k==='noise13'&&dx*b.vx<0&&Math.abs(dx)<46&&Math.abs(b.y-p.y)<22)return 'jump';
      if(b.k==='gear13'&&Math.abs(dx)<26)return dx>0?'left':'right';
      if(/sand|cog|bat/.test(b.k)&&dx*b.vx<0&&Math.abs(dx)<44){const y=b.y+b.vy*(dx/-(b.vx||1)); if(y>p.y-38&&y<p.y+4)return y>p.y-24?'jump':'duck';} }
    for(const q of G.enemies){ if(!q.active||q.dead||L.frozen())continue; const dx=q.x-p.x;
      if(q.type==='penny13'&&q.state==='strike'&&dx*q.dir<0&&Math.abs(dx)<62&&near(q.y,p.y,24))return 'jump';
      if(q.type==='minute13'&&(q.state==='tell'&&q.st>30||q.state==='strike')&&Math.abs(dx)<125&&near(q.y,p.y,24))return Math.abs(dx)<60?'jump':dx>0?'left':'right';
      if(q.type==='cuckoo13'&&q.state==='tell'&&near(q.tx,p.x,28))return p.x<q.tx?'left':'right';
      if(q.type==='count13'&&q.state==='tell'&&q.move==='dive'&&near(q.tx,p.x,58))return p.x<G.cam.x+100?'right':'left';
      if(q.type==='count13'&&q.state==='tell'&&q.move==='rain')for(const u of q.targets)if(near(u,p.x,26))return p.x>=u&&u+40<G.cam.x+320?'right':p.x>G.cam.x+50?'left':'right';
    } return '';
  };
  const k={};
  for(;r.frames<max;r.frames++){
    const p=G.p; for(const n in k)delete k[n];
    if(watch)watch(r.frames,r);
    if(G.state==='over'){ e.step(1,['enter']); e.step(1); if(++air>2000)break; continue; }
    if(G.state!=='play'){ r.state=G.state; break; }
    if(S.scene){ r.ending=true; if(o.stopAtEnding)break; if(r.frames%40===0)k.enter=1; }
    const sec=Math.min(5,G.section), T=G.time, th=dodge&&!p.ride&&!p.dead?threat(p):'';
    r.time[sec]++;
    let zHold=false;
    const foe=G.enemies.filter(q=>q.active&&!q.dead&&!q.inv&&q.type!=='chain13').sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    k.fire=1;
    const foeNear=foe&&Math.abs(foe.x-p.x)<170&&Math.abs(foe.y-p.y)<40;
    if(p.ride){                                       // the dragon
      const c=G.enemies.find(q=>q.active&&!q.dead&&q.type==='chain13'),b=G.enemies.find(q=>q.active&&!q.dead&&q.type==='clockbat13');
      let y=(c||b||{y:140}).y+16; if(!c&&b)y=b.y+14;
      if(dodge)for(const s of G.eb)if(s.k==='batshot13'&&s.x>p.x&&s.x<p.x+110){const yy=s.y+s.vy*((s.x-p.x)/2.3);if(near(yy,p.y-12,24))y=p.y+(yy>p.y-12&&p.y>100?-40:40);}
      if(p.y<y-3)k.down=1; else if(p.y>y+3)k.up=1;
      k.right=1;
    } else if(S.room){
      const m=S.room,cx=m.cx; let tx=null;
      if(m.i===0){ const q=foe; if(q){ if(p.onPlat&&T%30<4){k.down=1;pressed.KeyZ=true;} if(Math.abs(q.x-p.x)>110)k[q.x>p.x?'right':'left']=1; else if(p.facing!==(q.x>p.x?1:-1))k[q.x>p.x?'right':'left']=1; } }
      if(m.i===1){ const t=m.goals.filter(q=>!q.done).sort((a,b)=>a.x-b.x)[0]; if(t){ if(t.x>p.x+5)k.right=1; if(t.x<p.x-5)k.left=1; zHold=p.y-16>t.y; if(p.onGround&&zHold&&zWas)zHold=false; } }
      if(m.i===2){ const t=m.goals.find(q=>!q.done); if(t){ if(t.x-p.x>90)k.right=1; else if(p.facing<0&&t.x>p.x)k.right=1; else if(t.x<p.x)k.left=1; }
        if(dodge)for(const q of m.rocks)if(near(q.x,p.x,30)){delete k.left;delete k.right;k[p.x>=q.x&&p.x<cx+330?'right':'left']=1;} }
      if(m.i===3){ const t=m.goals.filter(q=>!q.done).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]; if(t){ if(t.x>p.x+6)k.right=1; if(t.x<p.x-6)k.left=1; if(near(t.x,p.x,70)&&p.y-24>t.y&&p.onGround)jumpFor=26; } }
    } else if(L.inShaft()&&sec===1){
      const at=p.onPlat, idx=n=>typeof n==='string'?n:null;
      if(p.onGround){ // where in the route is he?
        if(at&&at.t==='step'){ const i=ROUTE.indexOf('w'+at.i); if(i>=0)leg=i+1; }
        else if(at&&at.l){ const i=ROUTE.indexOf(L.ledges.indexOf(at)); if(i>=0)leg=i+1; else if(L.ledges.indexOf(at)===3)leg=3; else leg=Math.min(leg,12); }
        else if(!at)leg=0;
      }
      const n=ROUTE[leg]; let t=null;
      if(typeof n==='string'){ const w=+n[1]; t=L.steps.filter(s=>s.i===w&&s.y<p.y+14&&s.y>p.y-50).sort((a,b)=>Math.abs(a.x+23-p.x)-Math.abs(b.x+23-p.x))[0]; last=t||last; if(!t){ // stand under its rising side
          const q=L.WHEELS[w],x=L.SHAFT+q.x-q.dir*q.r; if(at){const a=at.x+8,b=at.x+at.w-8,u=Math.max(a,Math.min(b,x));if(u>p.x+4)k.right=1;if(u<p.x-4)k.left=1;} } }
      else t=L.ledges[n];
      if(t){ const c=t.x+t.w/2, a=t.x+10,b=t.x+t.w-10, u=Math.max(a,Math.min(b,p.x)), gap=Math.abs(u-p.x), up=p.y-t.y;
        if(p.onGround){ if(up<=52&&up>-20&&gap<(up>30?48:70)){ jumpFor=30; k[u>p.x+2?'right':u<p.x-2?'left':'_']=1; }
          else if(at&&at.t!=='step'){ const x=Math.max(at.x+4,Math.min(at.x+at.w-4,u)); if(x>p.x+3)k.right=1; if(x<p.x-3)k.left=1; } else if(!at){ if(u>p.x+3)k.right=1; if(u<p.x-3)k.left=1; }
          else if(up<70&&up>-10){ const x=Math.max(at.x+6,Math.min(at.x+at.w-6,u)); if(x>p.x+3)k.right=1; if(x<p.x-3)k.left=1; } }
        else { if(c>p.x+3)k.right=1; if(c<p.x-3)k.left=1; } }
      if(dodge)for(const w of S.weights)if(w.y!=null&&w.t<80&&near(w.x+L.SHAFT,p.x,20)&&p.onGround&&!(at&&at.t==='step')){jumpFor=0;delete k.left;delete k.right;k[at&&p.x+30>at.x+at.w?'left':'right']=1;}
    } else if(sec===5){
      const c=G.enemies.find(q=>q.type==='count13');
      const goal=G.cam.x+ (dodge?150:200);
      if(p.x<goal-8)k.right=1; else if(p.x>goal+8)k.left=1; else if(p.facing<0)k.right=1;
      const aim=foe&&foe.type==='alarmo13'?foe:c; if(aim&&!k.left&&!k.right&&(aim.x>p.x)!==(p.facing>0))k[aim.x>p.x?'right':'left']=1;
      if(dodge&&p.onGround&&!p.onPlat&&c&&(c.move==='double'||c.move==='stroke')&&c.state==='tell'&&c.st>20)jumpFor=26;
      if(p.onPlat&&p.onPlat.t==='hand'&&dodge&&c&&c.state==='rest'&&T%50===0)k.down=1;
      if(foe&&p.bombs>0&&T%70===0)k.bomb=1;
    } else {
      // walk right; robots in the way are shot first
      if(foeNear&&(foe.x>p.x)&&foe.x-p.x<(dodge?120:60)&&sec!==2)k._=1; else k.right=1;
      if(foeNear&&foe.x<p.x&&p.x-foe.x<70&&T%60<20){delete k.right;k.left=1;}
      if(foeNear&&T%95===0&&p.bombs>2)k.bomb=1;
      const wall=G.locks.find(l=>l.active&&!l.done&&!l.boss); if(wall&&foe&&p.x>G.cam.x+240&&foe.x<p.x){delete k.right;if(p.facing>0)k.left=1;}
      if(foe&&foe.type==='cuckoo13'&&near(foe.x,p.x,110)&&T%40===0&&p.onGround)jumpFor=20;
      if(sec===2){ const q=L.PITS.findIndex(([a,b])=>p.x>a-26&&p.x<b); if(q>=0){ const [a,b]=L.PITS[q],w=L.SWINGS[q],u=L.bob(w);
          if(p.onGround&&p.x<a){ delete k.right; delete k.left; if(p.x<a-14)k.right=1; else if(u.x<w.x-30&&u.dir<0){want=1;} if(want){k.right=1;jumpFor=200;} }
          else { k.right=1; if(S.grab){ jumpFor=u.x>w.x+44?0:200; want=0; delete k.right; if(!jumpFor)k.right=1; } } } else {want=0; if(jumpFor>100)jumpFor=0;} }
      if(sec===3){ const d=L.DOORS.find(d=>doors.includes(d.i)&&!L.freedFriend(d.i)); if(d){ delete k.left; delete k.right; if(!foeNear||dodge===0){ if(p.x<d.x-8)k.right=1; else if(p.x>d.x+8)k.left=1; else if(p.onGround&&T%4===0){k.enter=1;} } } }
    }
    if(th&&!S.grab){ if(th==='jump'){ if(p.onGround)jumpFor=24; } else if(th==='duck'){ if(p.onGround&&!(p.onPlat))k.down=1; } else { delete k.left; delete k.right; k[th]=1; } }
    if(dodge&&sec!==4&&!L.frozen()&&!S.room&&foeNear){ const b=G.props.find(q=>q.k==='bell13'&&!q.cd&&Math.abs(q.x-p.x)<120&&(q.x>p.x)===(p.facing>0)); if(b&&p.onGround&&T%30===0)jumpFor=Math.max(jumpFor,16); }
    // stuck for four seconds: hop
    if(Math.abs(p.x-lx)>10||Math.abs(p.y-ly)>10){lx=p.x;ly=p.y;stuck=0;}else if(++stuck>240){jumpFor=20;stuck=120;}
    if(idle>0){idle--;for(const n of ['left','right','fire'])delete k[n];}else if(rnd()<1/140&&p.onGround&&!S.grab)idle=8+rnd()*34|0;
    if(jumpFor>0){jumpFor--;zHold=!(p.onGround&&zWas);}
    if(zHold&&!zWas)pressed.KeyZ=true; keys.KeyZ=zHold; zWas=zHold;
    if(k.enter)keys.Enter=false; if(k.bomb)keys.KeyC=false;
    const h=p.hearts,s0=p.dead,cont=G.continues,near0=[...G.eb.filter(b=>Math.hypot(b.x-p.x,b.y-p.y+16)<44).map(b=>b.k),...G.enemies.filter(q=>q.active&&Math.hypot(q.x-p.x,q.y-p.y)<60).map(q=>q.type)][0]||'other';
    e.step(1,Object.keys(k).filter(n=>n!=='_'));
    if(G.p===p&&p.hearts<h){ r.hits[sec]+=h-p.hearts; r.by[near0]=(r.by[near0]||0)+1; if(o.log)console.log((r.frames/60).toFixed(1),'hit in',sec,'by',near0,'x',p.x|0,'y',p.y|0,S.up|0,'hearts',p.hearts); }
    if(!s0&&p.dead)r.deaths++;
    if(G.continues>cont)r.continues++;
  }
  Object.assign(r,{seconds:Math.round(r.frames/60),state:G.state,x:G.p.x|0,sec:G.section,freed:[...G.freed].length,errors:e.errors.length,score:G.score,act:S.act,up:S.up|0});
  r.total=r.hits.reduce((a,b)=>a+b,0); r.times=r.time.map(t=>Math.round(t/60)).join('/'); delete r.time; delete r.door;
  return r;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,seed='1',dodge='0',doors='0123',from='0',max='420']=process.argv,e=boot(+seed);
  const r=play(e,{seed:+seed,hero:+seed%2,dodge:+dodge,doors:[...doors].map(Number).filter(n=>n<4),from:+from,max:+max*60,log:process.env.LOG,diff:process.env.DIFF});
  console.log(JSON.stringify(r)); if(e.errors.length)console.log(e.errors[0]); process.exit(0);
}
