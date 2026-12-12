'use strict';
{
  const lv=L12.level,update12=lv.update;
  let section=-1,act=-1,prev=0;
  lv.update=function(){
    update12();
    const boss=G.enemies.find(e=>e.active&&ENEMY_TYPES[e.type].boss);
    const p=G.p;
    if(G.section!==section||boss&&boss.act!==act){
      section=G.section;if(boss)act=boss.act;
      console.log('AREA',section+1,Math.round(G.time/60),Math.round(p.x),G.lives,p.hearts,'notes',G.freed.size,boss?.type,boss?.act);
    }
    if((p.inv===100||p.dead===1)&&prev!==G.time){
      prev=G.time;
      console.log('HIT',Math.round(G.time/60),Math.round(p.x),Math.round(p.y),p.hearts,boss?.move,boss?.state,
        G.enemies.filter(e=>e.active&&Math.abs(e.x-p.x)<60).map(e=>e.type+'='+e.state).join(','),G.eb.map(b=>b.k).join(','));
    }
  };
}
