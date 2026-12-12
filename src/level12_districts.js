'use strict';
{
// Each street is a two-way space until the hero commits to the next boss.
// Both doors work in either order. The opposite door stays open after the first stamp.
const {level:lv,s:S,BEAT,SWING,FAN,DASH,MASK,tip}=L12;
const {abs,min,max}=Math;
const names=['KOI CANAL','BUN TOWER','ECHO SHRINE','KITE MAIL','SUN FORGE','GEAR NEST'];
const doors=lv.pows.map(({x},id)=>({id,x,name:names[id]}));
const districts=[0,SWING,DASH].map((left,i)=>({
  i,left,end:[BEAT,FAN,MASK][i],gate:[BEAT,FAN,MASK][i]-92,
  doors:doors.slice(i*2,i*2+2),cat:[740,2960,5420][i]
}));
const district=()=>G.section%2===0?districts[G.section/2]:null;
const open=d=>d.doors.some(o=>G.freed.has(o.id));
const complete=d=>d.doors.every(o=>G.freed.has(o.id));
const nearDoor=()=>district()?.doors.find(o=>abs(o.x-G.p.x)<38&&!G.freed.has(o.id));
// Staircases end in a return jump. Players on the upper route can walk over patrols
// or drop through the fabric. The roof edge and the one-way collider coincide.
const roof=(x,y,w,type)=>lv.plats.push({x,y,w,type});
lv.plats.length=0;
for(const d of districts){
  const c=d.cat;
  const type=['silk','tile','cloud'][d.i];
  const base=[180,188,166][d.i];
  roof(c-265,base,106,type);
  roof(c-135,base-37,97,type);
  roof(c-22,base-70,92,type);
  roof(c+93,base-40,94,type);
  roof(c+204,base,90,type);
}
for(const [x,y,w] of [[2175,191,110],[2330,156,98],[2500,187,115],[3300,190,92],[3475,161,96],[3670,185,118]])roof(x,y,w,'tile');
for(const [x,y,w] of [[155,178,87],[1054,169,37],[1230,176,112]])roof(x,y,w,'silk');
for(const [x,y,w] of [[4600,158,112],[4744,139,56],[4980,161,102],[5740,155,108],[5986,125,78],[6080,144,107],[6200,160,91]])roof(x,y,w,'cloud');

function startDistrict(){
  // beginMission creates a fresh set. Continue after a lost life keeps it.
  if(S.run!==G.freed){S.run=G.freed;S.cats=new Set();}
  Object.assign(S,{room:null,roofJump:false,block:false,near:null,catGuard:false});
}
function trackDistrict(){
  const d=district(),p=G.p;
  if(!d||G.intro||p.dead)return;
  if(p.x-G.cam.x<158&&G.cam.x>d.left){
    G.cam.x=max(d.left,G.cam.x-4,p.x-158);
  }
  if(!open(d))p.x=min(p.x,d.gate-24);
}
function explore(){
  const d=district(),p=G.p;
  S.near=null;S.block=false;
  if(!d||G.intro||p.dead)return;
  S.near=nearDoor();
  if(!open(d)){
    p.x=min(p.x,d.gate-24);
    S.block=p.x>d.gate-170;
  }
  const pl=lv.plats.find(a=>a.x===d.cat-22);
  if(!S.cats.has(d.i)&&abs(p.x-d.cat)<21&&abs(p.y-pl.y)<35){
    S.cats.add(d.i);Snd.freed();addScore(750,d.cat,pl.y-40);
    sparks(d.cat,pl.y-14,18,'#ffb631');tip('LUCKY CAT! SHIELD FOR THE NEXT BOSS!',180);
    G.checkpoint=d.cat-185;
  }
  if(S.near&&pressed.Enter){
    S.room=L12.makeRoom(S.near.id);
    S.swing=null;S.boost=S.held=0;
    G.banner=G.big=null;G.goT=0;
    Snd.select();
  }
}
function leaveRoom(won){
  const o=doors[S.room.id],p=G.p,d=district();
  S.room=null;p.inv=max(p.inv,90);S.swing=null;S.wind=0;S.near=null;
  if(!won){tip('TRY THE OTHER DOOR OR COME BACK LATER!',120);return;}
  if(G.freed.has(o.id))return;
  freePow({id:o.id,x:p.x,y:p.y,kind:'note12',state:'tied',earned:true});
  G.checkpoint=o.x-180;
  Snd.pickup();
  if(complete(d)){
    tip(G.freed.size===6?'FULL BAND! ENCORE AT MOON GATE!':'DUET! EXTRA DAMAGE AT THE NEXT BOSS!',175);
  }else tip('GATE OPEN! FIND THE DUET OR GO RIGHT!',175);
}
Object.assign(L12,{doors,districts,district,open,complete,startDistrict,trackDistrict,explore,leaveRoom});
}
