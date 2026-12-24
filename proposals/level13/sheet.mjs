// Composes proposal-sheet.png from the frames of render.mjs: RR_GAME=$PWD node proposals/level13/sheet.mjs
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {boot} from '../../tools/mission4/runtime.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const {loadImage}=createRequire(new URL('../../tools/harness/harness.mjs',import.meta.url))('@napi-rs/canvas');
const e=boot(13),canvas=e.canvas,text=e.get('text');
const areas=[
  ['square','The Square That Stopped','Shoot a bell: robots and their shots freeze for three seconds.'],
  ['gears','The Gear Shaft','The first climb straight up. Ride the gears, dodge the weights.'],
  ['cuckoo','Cuckoo Row','Swing on the great pendulum while the cuckoos pop out.'],
  ['hours','The Hall of Hours','Doors into old missions. Free the friends locked behind them.'],
  ['dragon',"The Dragon's Climb",'Fly round the tower on the parade dragon and break the chains.'],
  ['boss','The Thirteenth Stroke','Count Clockfang in three acts, on the hands of his own clock.']
];
const story=['THE STORY','','Count Clockfang has his whole','golden key. He winds up the','great clock of the town.','','If it strikes THIRTEEN, time','stops for ever. The heroes','climb the tower to stop it,','and every friend they made','on the way comes to help.'];
const gold='#ffd063',mint='#72f8d4',white='#fff7e2',night='#100e23';
const pad=32,gap=32,w=960,h=540,top=148,step=h+118,width=2*w+2*pad+gap,height=top+step*3+h+44;
canvas.width=width;canvas.height=height;
const g=canvas.getContext('2d'),rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
g.imageSmoothingEnabled=false;
rect(0,0,width,height,night);rect(0,0,width,6,gold);
text('ROBOT RUMBLE   /   MISSION 13',pad,27,mint,3);
text('MIDNIGHT CLOCK TOWER',pad,69,gold,7);
text('PICTURE PROPOSAL',width-pad,27,white,3,'right');
text('The last mission of the story.',width-pad,65,white,3,'right');
text('Mock pictures, not built yet.',width-pad,97,white,3,'right');
async function frame(file,x,y){
  const f=await loadImage(dir+file+'.png');
  if(f.width!==480||f.height!==270)throw Error('Incorrect resolution for '+file);
  rect(x-2,y-2,w+4,h+4,'#565276');g.drawImage(f,x,y,w,h);
}
for(let i=0;i<areas.length;i++){
  const [file,name,action]=areas[i],x=pad+i%2*(w+gap),y=top+Math.floor(i/2)*step;
  await frame(file,x,y);
  rect(x,y+h+19,52,36,mint);text('0'+(i+1),x+10,y+h+26,night,3,'left',null);
  text(name,x+70,y+h+22,gold,4);
  if(action.length*12>w)throw Error('Long caption for '+file);
  text(action,x,y+h+72,white,2);
}
const y=top+3*step;await frame('cast',pad,y);
story.forEach((s,i)=>text(s,pad+w+gap+40,y+20+i*46,i?white:gold,i?5:6));
rect(0,height-6,width,6,mint);
fs.writeFileSync(dir+'proposal-sheet.png',canvas.toBuffer('image/png'));
process.exit(0);
