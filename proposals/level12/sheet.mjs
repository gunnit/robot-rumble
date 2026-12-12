import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {boot} from '../../tools/mission4/runtime.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const require=createRequire(new URL('../../tools/harness/harness.mjs',import.meta.url));
const {loadImage}=require('@napi-rs/canvas');
const e=boot(12),canvas=e.canvas;
const episodes=[
  ['market','Lantern Market','Free a note. Hear an instrument join the parade.'],
  ['beat','Drum Bridge','Watch Boompaw lift his sticks. Jump the drum waves.'],
  ['swing','The Lantern Swing','Hold Z to catch a lantern. Release to fly over the roofs.'],
  ['fan','The Wind Palace','Hook on when Fanfare opens her tail and blows you back.'],
  ['rush','Dragonback Dash','Race along the dragon. Jump the clamps as they snap.'],
  ['mask','Moon Gate','Break the locks on Brassjaw and set the dragon free.']
];
const gold='#ffd063',mint='#72f8d4',white='#fff7e2',night='#100e23';
const text=e.get('text');
const pad=32,gap=32,w=960,h=540,top=148,step=h+118;
const width=2*w+2*pad+gap,height=top+step*3+12;
canvas.width=width;canvas.height=height;
const g=canvas.getContext('2d');
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
g.imageSmoothingEnabled=false;
rect(0,0,width,height,night);
rect(0,0,width,6,gold);
text('ROBOT RUMBLE   /   MISSION 12',pad,27,mint,3);
text('SKY DRAGON PARADE',pad,69,gold,7);
text('IN-ENGINE STORYBOARD',width-pad,27,white,3,'right');
text('Paddles found a little lantern fish at sea.',width-pad,65,white,3,'right');
text('Now Wick needs your help to bring back the music.',width-pad,97,white,3,'right');
for(let i=0;i<episodes.length;i++){
  const [file,name,action]=episodes[i],x=pad+i%2*(w+gap),y=top+Math.floor(i/2)*step;
  const frame=await loadImage(dir+file+'.png');
  if(frame.width!==480||frame.height!==270)throw Error('Incorrect resolution for '+file);
  rect(x-2,y-2,w+4,h+4,'#565276');
  g.drawImage(frame,x,y,w,h);
  rect(x,y+h+19,52,36,mint);
  text('0'+(i+1),x+10,y+h+26,night,3,'left',null);
  text(name,x+70,y+h+22,gold,4);
  if(action.length*6*2>w)throw Error('Long caption for '+file);
  text(action,x,y+h+72,white,2);
}
rect(0,height-6,width,6,mint);
fs.writeFileSync(dir+'proposal-sheet.png',canvas.toBuffer('image/png'));
