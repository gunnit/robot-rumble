'use strict';
// Still frames using the game's own player, play loop, canvas, font, HUD, warnings and controls.
{
const {sky,hills,town,pagoda,roof,lantern,garland,floats,bridge,petals,picture,paint,
  ink,sun,red,cream,mint,shade,row,grad,gold,ruby,jade,steel,wick,bot,boompaw,fanfare}=Parade;
const {floor,round,abs,cos,sin,PI}=Math;
const scenes=Parade.scenes={};
const confetti=[0xffef99,0xff5476,0xffc096,0xfc4661];
function blossoms(p,x,y,s){
  const {arc,oval,line,dot}=p,rnd=M8.rng(x+157);
  arc(ink,15,2,[x,y+100],[x+36*s,y+42],[x-8*s,y+31],[x+67*s,y-9]);
  for(let i=0;i<9;i++){
    const u=x+s*(rnd()*119-20),v=y+rnd()*58-20;
    arc(0x401534,5,1,[x+12*s,y+54],[x+19*s,v+10],[u,v]);
    for(let j=0;j<21;j++){
      const a=u+rnd()*37-17,b=v+rnd()*21-10,r=rnd()*8+3;
      oval(a,b,r,r*.75,(dx,dy)=>row([0xffdbac,0xff7595,0xd03167,0x731a52],.5+(dy-v)/24+M8.nz(dx,dy)*.26));
    }
    for(let j=0;j<22;j++){
      const a=u+rnd()*49-23,b=v+rnd()*29-16;
      line(a,b,a+1,b-1,confetti[j%4]);dot(a+2,b,0xffb49d);
    }
  }
}
function stall(p,x,y,w,c){
  const {box,orb,oval,line}=p;
  box(x-w+6,y-78,w*2-12,78,0x371431);
  box(x-w+9,y-56,w*2-18,40,0xff9b44);
  for(let u=x-w+10;u<x+w-9;u+=6)box(u,y-54,2,37,0x7d2934);
  for(let j=0;j<7;j++){
    const u=x-w+16+j*(2*w-32)/6;
    line(u,y-19,u,y-37,ink,2);
    for(let i=0;i<3;i++)orb(u,y-24-i*6,4,4,j%2?ruby:gold);
  }
  box(x-w+5,y-20,w*2-10,20,c);box(x-w+4,y-20,w*2-8,3,cream);
  for(let u=x-w+9;u<x+w-10;u+=12){
    box(u,y-63,10,19,c);oval(u+5,y-45,5,3,c);box(u+2,y-46,6,1,sun);
    box(u+1,y-14,2,11,ink);
  }
  roof(p,x,y-61,w,23,0x194061,0xffb749,true);
  for(const s of [-1,1])lantern(p,x+s*(w-5),y-44,8);
}
function notes(p,x,y,c){
  p.line(x,y,x,y-9,ink,4);p.line(x,y-9,x+7,y-11,ink,4);p.line(x+7,y-11,x+7,y-2,ink,4);
  p.line(x,y,x,y-9,c,2);p.line(x,y-9,x+7,y-11,c,2);p.line(x+7,y-11,x+7,y-2,c,2);
  for(const s of [0,1]){p.oval(x-2+s*7,y-s*2,4,3.3,ink);p.oval(x-2+s*7,y-s*2,3,2.2,c);}
}
function chime(p,x,y){
  p.oval(x,y,16,16,ink);p.orb(x,y,15,15,gold);p.oval(x,y,12,12,ink);
  p.orb(x,y,11,11,jade);notes(p,x-3,y+6,cream);
  p.spark(x-10,y-10,2,cream);
}
function trailing(p,x,y,r){
  for(const s of [-1,1]){
    p.curve(ink,3,[x,y],[x-22,y+s*r*.5],[x-38,y-s*r*.2],[x-52,y+s*r]);
    p.curve(sun,2,[x,y],[x-22,y+s*r*.5],[x-38,y-s*r*.2],[x-52,y+s*r]);
  }
}
function string(p,x,y,u,v){
  p.line(x,y,u,v,ink,4);p.line(x,y,u,v,sun,2);
  for(let i=0;i<8;i++){
    const t=i/8;
    p.box(round(x+(u-x)*t)-1,round(y+(v-y)*t)-1,3,2,i%2?cream:0xe37d2c);
  }
}
function launch(p,x,y){
  const {line,oval,box}=p;
  line(x,y,x,y+14,ink,3);line(x,y,x,y+14,sun);
  lantern(p,x,y+24,12,0x05bcb7,true);
}
function roofWalk(p,x,y,w){
  p.box(x+3,y+7,w-6,104,0x401939);
  for(let u=x+8;u<x+w-10;u+=12){
    p.box(u,y+18,9,24,0xff9b44);p.box(u+1,y+18,5,24,0xffd27a);p.box(u+4,y+18,1,24,ink);
    p.box(u,y+27,10,2,ink);
  }
  for(let i=0;i<3;i++)roof(p,x+floor(w/2),y+17-5*i,floor(w/2)-5*i,8,0x184260,0x66afaf,true);
  p.box(x,y+43,w,5,ink);p.box(x,y+43,w,1,sun);
  for(let u=x+6;u<x+w-4;u+=10){
    p.box(u,y+49,7,32,0x882239);p.box(u+1,y+51,2,27,0xd54731);
    p.box(u,y+50,8,4,0xd97038);
  }
  garland(p,x,y+47,x+w,y+47,12,Math.floor(w/25),4);
  p.box(x+6,y,w-12,3,ink);p.box(x+6,y,w-12,2,sun);p.box(x+10,y,w-20,1,cream);
  for(const u of [x+6,x+w-6])lantern(p,u,y+22,6);
}
scenes.market={
  title:'LANTERN MARKET',hero:0,x:134,y:218,score:1460,shot:true,found:0,
  hint:'FREE THE MUSIC NOTES!',
  draw(p){
    sky(p,0,186,101,32); hills(p,0,137,37,0x773557);
    pagoda(p,291,182,24,5,0x974859,0xffd68b);
    pagoda(p,91,178,15,4,0xa54a51,0xffcb70);
    town(p,0,210,29);
    pagoda(p,380,212,44,4,0x492445,0xffac47,true);
    pagoda(p,19,201,36,4,0x582451,0xffb652,true);
    floats(p,0,14);garland(p,-15,2,351,26,52,10,5);garland(p,342,17,510,9,50,5,6);
    blossoms(p,0,47,1);blossoms(p,479,72,-1);
    stall(p,14,218,58,0xb52136);stall(p,455,218,55,0xad2441);
    bridge(p,0,480,218,0xac3930);
    for(const x of [115,134,157,256,331])p.oval(x,218,11,1.8,ink);
    petals(p,729,61,confetti);
    paint(p,bot('hare'),256,199);
    paint(p,bot('wheel'),331,195);
    paint(p,bot('drone'),334,126);
    paint(p,wick(),97,156);
    chime(p,191,142);
    for(const x of [178,214])p.box(x,199,7,2,0xffffb3);
  },
  front(){M8.bang(256,165,0);M8.glow(191,142,25,'#ffb61b',.26);}
};
scenes.beat={
  title:'DRUM BRIDGE',hero:1,x:127,y:184,air:true,score:4010,boss:'BOOMPAW',hp:61,found:1,
  hint:'JUMP THE DRUM WAVE!',
  draw(p){
    sky(p,1,132,108,43);hills(p,1,153,13,0x461639);town(p,1,199,32,true);
    pagoda(p,239,181,17,5,0x6f2547,0xf38745);
    pagoda(p,35,194,41,4,0x39162f,0xffb03e,true);
    pagoda(p,464,187,39,5,0x361733,0xffb951,true);
    garland(p,0,5,237,8,45,7,4);garland(p,228,7,480,8,47,7,4);
    floats(p,1,36);
    for(const x of [15,468]){
      p.box(x-7,29,14,200,ink);p.box(x-5,30,9,200,0x9e2131);p.box(x-3,30,3,200,red);
      for(const y of [63,122,174,207]){p.box(x-8,y,16,5,ink);p.box(x-7,y,14,3,sun);}
      const u=x<50?x+34:x-34;
      p.line(x,71,u,71,ink,6);p.line(x,70,u,70,sun);
      p.line(u,70,u,100,ink,2);lantern(p,u,105,14);
      Parade.drum(p,x,195,31);
    }
    bridge(p,0,480,222,0x902433,false);petals(p,333,42,confetti);
    p.oval(339,223,56,3,ink);
    paint(p,boompaw(),342,222);
    for(const x of [97,193]){
      for(let j=0;j<3;j++){
        const u=x+j*6;
        p.curve(ink,6,[u,220],[u+8,205],[u,192]);
        p.curve(j===0?cream:0xff612f,3,[u,220],[u+8,205],[u,192]);
        p.box(u-2,220,10,2,sun);
      }
      p.shine(x,212,28,0xff8247,.44);
    }
    notes(p,236,190,sun);notes(p,422,132,cream);
    p.shine(126,161,39,0xffbb60,.54);paint(p,wick(),84,145);
  },
  front(){M8.bang(264,117,0);}
};
scenes.swing={
  title:'THE LANTERN SWING',hero:0,x:179,y:160,air:true,score:6380,found:2,
  hint:'HOLD Z TO SWING. LET GO TO FLY!',
  draw(p){
    sky(p,2,323,78,34);hills(p,2,161,402,0x332455);
    pagoda(p,290,226,19,5,0x4c376d,0xe38784);
    pagoda(p,65,215,23,6,0x382557,0xffad81);
    town(p,2,251,29);floats(p,2,34);
    pagoda(p,436,246,39,6,0x281b46,0xffba57,true);
    roofWalk(p,-15,193,111);roofWalk(p,347,171,166);
    // The catch net is the long route.
    for(let x=85;x<360;x+=8){
      const y=round(227+14*sin((x-85)*PI/275));
      p.line(x,y,x+12,y+17,0xe16e5c,2);p.line(x,y,x-12,y+17,0xf5bd70,2);
      p.box(x,y,8,3,sun);
    }
    for(const x of [138,285]){
      p.line(x,0,x,40,ink,3);p.line(x,0,x,40,sun);
      launch(p,x,40);
    }
    for(let j=0;j<15;j++){
      const a=1.5-j*.09,x=round(138+cos(a)*76),y=round(70+sin(a)*76);
      p.oval(x,y,2,2,cream);
    }
    string(p,138,84,172,140);
    trailing(p,172,151,12);paint(p,wick(),209,104);
    chime(p,248,112);paint(p,bot('kite'),307,149);
    paint(p,bot('hare'),420,152);
    petals(p,347,29,confetti);
  },
  front(){M8.bang(308,116,0);M8.glow(138,64,33,'#21ffd9',.32);M8.glow(285,64,33,'#21ffd9',.28);}
};
scenes.fan={
  title:'THE WIND PALACE',hero:1,x:108,y:225,shot:true,score:9120,found:3,boss:'FANFARE',hp:74,
  hint:'HOLD Z TO HANG ON!',
  draw(p){
    sky(p,3,183,100,38);hills(p,3,154,7,0x143050);
    pagoda(p,23,212,36,5,0x14305a,0xffcb7a,true);
    pagoda(p,470,215,31,5,0x17224a,0xff9c68,true);
    town(p,3,232,51);floats(p,3,21);
    bridge(p,0,480,225,0x256282);
    p.box(72,0,3,57,ink);launch(p,73,53);string(p,73,96,102,205);
    for(const [x,y,w] of [[109,130,110],[192,171,82],[153,187,123],[64,150,87]]){
      p.curve(0x8cf5ff,2,[x+w,y],[x+w*.18,y+6],[x-12,y-4],[x+1,y-10]);
      p.curve(0xfaffd3,1,[x+1,y-10],[x+14,y-11],[x+11,y-5]);
      p.line(x+24,y+4,x+w*.75,y+5,0x6ef4ff);
      p.poly(cream,[x+23,y+1],[x+29,y-4],[x+28,y+1],[x+30,y+6]);
    }
    paint(p,wick(),128,118,true);petals(p,46,62,[mint,cream,sun]);p.shine(107,201,41,0x5ffef9,.52);
    p.oval(345,225,37,3,ink);paint(p,fanfare(),345,224);
    for(const x of [147,184,220])p.box(x,206,7,2,cream);
  },
  front(){M8.glow(338,184,27,'#0dfbd9',.38);M8.bang(258,158,0);}
};
Object.assign(Parade,{notes,chime,string,launch,roofWalk,trailing});
Parade.stage=key=>{
  const s=scenes[key];
  const art=M8.memo(()=>M8.px.mk(picture(W,H,0,0,s.draw,false),false));
  LEVELS.push({
    mission:'MISSION 12',title:'SKY DRAGON PARADE',heroStart:s.x,end:7200,
    sections:[{x:0,name:s.title}],terrain:null,plats:[],spawns:[],pows:[],props:[],locks:[],
    music:'main',bossMusic:'boss',
    update(){
      Object.assign(G.p,{x:s.x,y:s.y,vx:1,vy:0,onGround:!s.air,onPlat:null,facing:1,aim:'fwd',
        crouch:false,knife:0,muzzle:s.shot?3:0,weapon:'pistol',bombs:6,hearts:3,inv:0,dead:0,kb:0,ride:null});
      G.cam.x=0;G.lives=3;G.score=s.score;G.big=G.banner=null;G.shake=0;G.parts=[];G.texts=[];
    },
    drawBG(){M8.px.blit(art(),0,0);},
    drawFront(){s.front();},
    drawOverlay(){
      panel(234,4,138,28);
      text('PARADE BAND',241,8,'#ffe495');
      for(let j=0;j<6;j++){
        const x=241+j*21;
        R(x,20,18,6,'#182240'); R(x+1,21,16,4,j<s.found?'#69ffce':'#565375');
      }
      text(s.found+'/6',365,8,'#fffada',1,'right');
      if(s.boss){
        panel(134,34,212,19);
        text(s.boss,140,37,'#ff8467');text(s.hp+'%',340,37,'#ffffff',1,'right');
        R(140,46,200,4,'#3a1414');R(140,46,s.hp*2,4,'#ff822e');R(140,46,s.hp*2,1,'#ffd0a0');
      }
      const w=s.hint.length*6+18;
      panel((W-w)/2,247,w,16);text(s.hint,W/2,251,'#fff09c',1,'center');
    }
  });
};
}
