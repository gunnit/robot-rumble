'use strict';
// Brassjaw is the wind-up mask. The turquoise parade dragon inside it is our friend.
{
const {sky,hills,town,pagoda,lantern,garland,floats,bridge,petals,picture,paint,scenes,
  ink,sun,red,cream,mint,shade,row,grad,gold,ruby,jade,steel,pearl,wick,bot,jewel,gear,
  chime,notes,string,launch,trailing}=Parade;
const {floor,round,abs,cos,sin,PI}=Math;
const {head,spine,chain,ridge}=Parade;
scenes.rush={
  title:'DRAGONBACK DASH',hero:0,x:135,y:ridge(135),score:13620,shot:true,found:4,
  hint:'JUMP THE RED CLAMPS!',
  draw(p){
    sky(p,4,376,126,37);hills(p,4,204,5,0x161340);
    town(p,4,268,682);pagoda(p,430,258,23,5,0x251c45,0xec6b5b);
    pagoda(p,67,255,41,6,0x351e46,0xff9f65,true);
    floats(p,4,32);
    // The dragon doubles back high above the roofs.
    const curve=x=>round(42+31*sin(x/70-1));
    for(let i=0;i<480;i++){
      const v=curve(i),r=round(8+i*.01);
      p.box(i,v-r-1,1,r*2+2,ink);
      p.box(i,v-r,1,2*r,jade[1]);p.box(i,v+r-4,1,4,0xf29a28);
      p.dot(i,v+r-3,sun);
      if(i%6===0)p.dot(i,v+r-3,0x72393b);
    }
    for(let i=-6;i<488;i+=10){
      for(const j of [0,1]){
        const u=i+j*5,y=curve(u)-6+j*5;
        p.oval(u,y,6,5,jade[0]);p.orb(u,y-1,5,4,[jade[0],jade[1],jade[2]]);
      }
      if((i+6)%60===0){
        const y=curve(i);p.line(i-2,y-13,i+4,y+11,ink,7);
        p.line(i-2,y-13,i+4,y+11,sun,5);p.line(i-2,y-13,i+4,y+11,red,3);
      }
    }
    for(let i=0;i<33;i++){
      const x=floor(M8.nz(i,168)*W),y=floor(92+M8.nz(i,169)*164);
      p.line(x,y,x+8+M8.nz(i,170)*41,y-1,grad(0xb98589,cream,M8.nz(i,29)*.6));
    }
    spine(p,ridge,-35,504);
    const x=275,y=ridge(x);
    for(const s of [-1,1]){
      const u=x+s*16;
      p.line(u,y,u+s*4,y-23,ink,12);
      p.line(u,y,u+s*4,y-23,0xee1743,8);
      p.poly(ink,[u+11*s,y-30],[u-12*s,y-23],[u+6*s,y-14]);
      p.poly(0xff1332,[u+8*s,y-28],[u-9*s,y-23],[u+6*s,y-17]);
      p.line(u+5*s,y-26,u-5*s,y-23,cream,2);
      p.oval(u,y,9,10,ink);p.orb(u,y,7,8,ruby);
    }
    p.box(x-21,y-6,43,13,ink);
    for(let i=0;i<5;i++)p.line(x-18+i*8,y+3,x-13+i*8,y-3,sun,4);
    trailing(p,113,181,9);paint(p,wick(),98,146);
    chime(p,204,120);paint(p,bot('rocket'),328,101);paint(p,bot('rocket'),394,128);
    paint(p,bot('wheel'),443,ridge(443)-22);
    p.box(173,180,7,2,cream);
    petals(p,81,27,[red,sun,mint]);
  },
  front(){M8.bang(275,ridge(275)-32,0);M8.glow(204,120,22,'#ffb61b',.26);}
};
scenes.mask={
  title:'MOON GATE',hero:1,x:137,y:154,air:true,score:18700,boss:'BRASSJAW',hp:28,found:6,
  hint:'SWING UP AND BREAK THE LAST LOCK!',
  draw(p){
    sky(p,5,119,124,57);hills(p,5,182,117,0x16183d);
    pagoda(p,24,224,29,6,0x251642,0xff963a,true);
    pagoda(p,190,228,17,5,0x301e53,0xbb6873);
    town(p,5,234,44);floats(p,5,75);
    p.box(83,0,3,40,ink);launch(p,84,38);
    string(p,84,80,130,134);
    paint(p,wick(),164,99);trailing(p,126,146,11);
    for(let j=0;j<8;j++){
      const x=162+12*j,y=136-5*sin(j*.46);
      p.oval(x,y,3,3,ink);p.oval(x,y,2,2,mint);
    }
    spine(p,x=>round(189-72*sin((x-350)/100)),335,535);
    chain(p,348,143,441,203);
    bridge(p,0,480,227,0x923339,false);
    paint(p,head(),356,135);
    notes(p,78,201,sun);notes(p,185,173,mint);
    petals(p,992,31,[red,sun,cream]);
    for(const [x,y] of [[209,77],[48,148],[169,52],[254,200],[427,68]])p.spark(x,y,2,sun);
  },
  front(){M8.glow(371,154,32,'#2bfcea',.22);M8.glow(324,130,24,'#ff5b29',.24);}
};
}
