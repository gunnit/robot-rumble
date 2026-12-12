'use strict';
{
// Use the engine music bus and mute key. The silent track keeps the standard scheduler quiet
// during the briefing. Additional parts join on the next eighth note without restarting the song.
TRACKS.parade12={bpm:144,bass:[0],mel:[0],drums:{}};
const call=[
  74,0,78,81,0,78,76,0, 71,74,0,78,0,74,71,0,
  67,71,74,0,78,76,74,0, 69,0,76,0,73,74,76,0,
  81,0,83,81,78,0,76,74, 71,0,74,78,83,0,81,78,
  79,0,78,76,74,71,74,0, 76,0,73,0,69,73,76,0
];
const reply=[
  71,71,0,78,0,76,74,71, 67,0,71,74,79,78,74,0,
  76,76,0,71,0,74,76,79, 78,0,73,0,70,73,78,0,
  83,0,83,81,78,74,71,0, 79,78,0,74,71,0,74,78,
  76,0,79,83,0,79,76,0, 78,73,70,66,70,73,78,82
];
const victory=[74,78,81,0,83,81,78,76,74,0,81,0,86,0,0,0];
const bpm={street:132,drum:150,swing:140,fan:156,dash:170,boss:178,free:150};
let last='',next=0,step=0;
L12.musicStep=(found,mode)=>{
  const ac=Snd.ac,bus=Snd.musBus;
  if(Music.track||last!==mode){Music.stop();last=mode;next=step=0;}
  if(!ac||!Music.on||G.state!=='play')return;
  const fight=mode==='boss'||mode==='drum'||mode==='fan',free=mode==='free';
  const tune=free?victory:fight?reply:call,dt=30/bpm[mode];
  const roots=free?[50,50]:fight?[47,43,40,42,47,43,40,42]:[50,47,43,45,50,47,43,45];
  if(next<ac.currentTime)next=ac.currentTime+.015;
  while(next<ac.currentTime+.1){
    const i=step%tune.length,j=i%8,root=roots[i>>3],d=next-ac.currentTime;
    const note=(type,n,t,v,delay=0)=>{if(n)Snd.tone(type,mf(n),mf(n),t*dt,v,d+delay*dt,bus);};
    const m=tune[i],run=mode==='dash'||mode==='boss';
    note(fight?'square':'triangle',m,free&&i===12?6:2.2,fight ? .095 : .25);
    if(j===0||j===4||(run&&j%2===0))Snd.tone('sine',155,47,.23,.47,d,bus);
    if(found.has(0)&&(j%2===0||j===3||run))note('triangle',root+[0,0,7,12,0,7,12,7][j],2,.35);
    if(found.has(1)&&(j===2||j===6||fight&&j===7))Snd.tone('triangle',230,83,.17,.25,d,bus);
    if(found.has(2)&&m&&(j===0||j===3||j===6))note('sine',m+12,3,.105,.5);
    if(found.has(3)&&j%2)note('square',root+(j===3?19:12),1.4,.046);
    if(found.has(4)&&j%2)Snd.tone('triangle',1180,560,.055,.12,d+dt*.5,bus);
    if(found.has(5)&&j>=4)note('sawtooth',tune[i-4]?tune[i-4]-12:0,2.4,.072);
    step++;next+=dt;
  }
};
}
