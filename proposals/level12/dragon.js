'use strict';
// Brassjaw is the wind-up mask. The turquoise parade dragon inside it is our friend.
{
const {sky,hills,town,pagoda,lantern,garland,floats,bridge,petals,picture,paint,scenes,
  ink,sun,red,cream,mint,shade,row,grad,gold,ruby,jade,steel,pearl,wick,bot,jewel,gear,
  chime,notes,string,launch,trailing}=Parade;
const {floor,round,abs,cos,sin,PI}=Math;
function head(){
  return picture(287,183,161,96,p=>{
    const {orb,oval,box,dot,line,poly,arc,curve}=p;
    // Flame-shaped mane. Split each tuft into three colours along the light.
    for(let i=0;i<11;i++){
      const a=i*.29-1.42, x=round(cos(a)*48), y=round(sin(a)*37),r=i%2?108:93;
      const pt=(d,w)=>[round(d*cos(a)+w*sin(a)+7),round(d*.72*sin(a)-w*cos(a))];
      poly(ink,pt(31,13),pt(78,15),pt(r,9),pt(83,0),pt(99,-13),pt(59,-12),pt(30,-3));
      poly(0xb31e27,pt(32,10),pt(74,13),pt(r-5,9),pt(78,0),pt(96,-11),pt(58,-10),pt(31,-3));
      poly(red,pt(32,9),pt(76,11),pt(r-9,9),pt(71,5),pt(87,-7),pt(66,-6),pt(30,-3));
      poly(sun,pt(41,3),pt(76,8),pt(65,0),pt(72,-3),pt(49,-4));
    }
    // Two forked antlers.
    for(const [x,y,d] of [[-21,-34,0],[11,-30,1]]){
      for(const [col,s,t] of [[ink,10,1],[0xad4327,8,.5],[sun,6,.45],[cream,2,.1]]){
        const h=y-2*(col===cream);
        arc(col,s,t,[x,h],[x+17,h-47],[x+39,h-22],[x+73,h-51]);
        arc(col,s*.64,.1,[x+28,h-27],[x+26,h-35],[x+37,h-50]);
        arc(col,s*.64,.1,[x+47,h-36],[x+50,h-49],[x+59,h-55]);
      }
    }
    // Hinged jaw. One long canine at either end of the row.
    oval(-9,0,57,51,ink);orb(-9,-1,55,49,jade);
    arc(ink,24,12,[-19,21],[-51,38],[-91,54]);
    arc(jade[2],21,9,[-19,21],[-51,38],[-91,54]);
    arc(ink,21,5,[-20,12],[-59,43],[-99,48]);
    arc(0xa2183b,11,3,[-22,26],[-74,42],[-92,48]);
    for(let j=0;j<7;j++){
      const x=-88+9*j,y=50-3*j;
      poly(0xffedb5,[x-4,y],[x-3,y-9-j%2*4],[x+4,y-2]);
    }
    arc(gold[1],6,1,[-95,54],[-65,64],[-15,33]);
    curve(sun,3,[-95,53],[-65,61],[-15,31]);
    for(let j=0;j<6;j++){
      const x=-86+j*8, y=57-j;
      arc(j%2?cream:sun,3,.4,[x,y],[x+5,y+11],[x+15,y+9],[x+12,y+20]);
    }
    // Red-lacquer faceplate, riveted edges, brass muzzle and crest.
    orb(-7,-8,52,43,ruby);
    poly(ink,[-51,-21],[-100,-7],[-110,14],[-98,26],[-31,18],[1,1]);
    poly(0xcd3026,[-51,-19],[-100,-4],[-107,14],[-94,23],[-31,16],[2,0]);
    poly(0xff5d2f,[-49,-17],[-103,-3],[-108,11],[-53,8],[-34,-1]);
    for(let i=0;i<7;i++){
      const x=-94+i*9,y=23-i;
      poly(ink,[x-6,y-2],[x+3,y+12],[x+5,y-3]);
      poly(cream,[x-4,y-2],[x+2,y+9],[x+4,y-3]);
    }
    poly(cream,[-98,18],[-89,43],[-82,18]);
    arc(ink,7,3,[-102,18],[-72,22],[-47,10],[-19,14]);
    arc(sun,5,1,[-102,18],[-72,22],[-47,10],[-19,14]);
    arc(cream,1,1,[-101,15],[-72,19],[-47,8],[-19,13]);
    orb(-95,3,19,13,gold);orb(-83,0,10,10,ruby);orb(-101,1,11,10,ruby);
    oval(-103,1,5,4,ink);oval(-84,0,4,4,ink);box(-108,-5,7,2,cream);
    for(let i=0;i<4;i++){
      const x=-64+4*i;
      line(x,-11,x+3,-2,0x972332,2);line(x,-13,x+3,-5,sun);
    }
    // Tear-shaped, backlit eye slot. The brow tips down towards the snout.
    poly(ink,[-58,-24],[-39,-13],[9,-39],[-5,-2],[-24,9],[-46,4]);
    poly(0xffff9a,[-50,-16],[-36,-9],[1,-28],[-9,-5],[-25,3],[-42,0]);
    oval(-31,-5,10,9,0xff402d);oval(-33,-5,5,8,ink);oval(-35,-8,2.4,2.4,cream);
    for(const [r,c] of [[8,ink],[6,sun],[3,cream]]){
      arc(c,r,.1,[-51,-21],[-28,-5],[-6,-49],[37,-47]);
    }
    poly(sun,[-25,6],[1,-1],[25,-23],[15,3],[32,1],[-1,13]);
    poly(0xe46626,[-17,10],[11,0],[18,-9],[12,7],[20,5],[0,11]);
    for(const [u,v] of [[-49,-29],[-39,-37],[-26,-42],[-9,-46],[9,-44]])jewel(p,u,v,2,red);
    for(let j=0;j<4;j++){
      const x=19+j*6;
      line(x,-14,x+7,-25,ink,4);line(x,-15,x+7,-26,sun,2);
    }
    gear(p,15,19,24);jewel(p,15,19,15,mint);
    oval(15,16,5.6,5.6,ink);box(12,17,6,11,ink);
    box(9,24,12,4,ink);
    jewel(p,-57,-25,7,mint);
    // Flowing whiskers.
    for(const [r,c] of [[3,ink],[1.7,sun]]){
      arc(c,r,1,[-84,9],[-151,19],[-109,-48],[-145,-34]);
      arc(c,r,1,[-145,-34],[-155,-26],[-143,-17],[-138,-29]);
      arc(c,r,1,[-88,10],[-119,11],[-140,56],[-151,39]);
      arc(c,r,1,[-151,39],[-156,29],[-146,27],[-145,34]);
    }
  });
}
const ridge=x=>round(184+20*sin((x-47)/67)+9*sin(x/38));
function spine(p,yAt,first,last){
  const {oval,poly,dot,box,line,orb,curve}=p;
  for(let x=first;x<last;x+=24){
    const y=yAt(x);
    oval(x,y+5,16,10,ink);oval(x,y+5,15,8,0x028c81);
  }
  for(let x=first;x<last;x++){
    const y=yAt(x);
    box(x,y,1,60,ink);
    box(x,y+3,1,53,jade[0]);
    box(x,y+43,1,14,row(gold,.31+(x%14)/30));
    box(x,y+44,1,2,sun);
    box(x,y+54,1,2,0x943038);
  }
  for(let j=0;j<5;j++){
    for(let x=first+j%2*10;x<last;x+=20){
      const y=yAt(x)+39-j*7;
      oval(x,y,11,8,ink);oval(x,y-.8,10.5,7,0x62e9a1);
      oval(x,y-2,10,7,(u,v)=>row(jade,abs(v-y+2)*.06+.21+(j-2)*.067));
      dot(x-4,y+2,cream);
    }
  }
  for(let x=first;x<last;x++){
    const y=yAt(x);
    box(x,y-1,1,8,ink);box(x,y,1,5,sun);dot(x,y,cream);dot(x,y+3,0xe06b1b);
  }
  for(let x=first+57;x<last;x+=99){
    const y=yAt(x);
    for(let j=-9;j<=9;j++){
      const r=abs(j);
      box(x+j,yAt(x+j)-1,1,61,r===9?ink:r<6?row(ruby,.74-j*.05):sun);
    }
    jewel(p,x,y+29,8,sun);
  }
}
function chain(p,x,y,u,v){
  for(let i=0;i<=12;i++){
    const a=i/12,dx=x+(u-x)*a,dy=y+(v-y)*a+sin(a*PI)*11;
    p.oval(dx,dy,8,6,ink);p.orb(dx,dy,7,5,steel);
    if(i%2===0)p.oval(dx,dy,4,2,ink);
  }
}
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
