import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
let chromium;
try {({chromium}=require('playwright'));} catch {({chromium}=require('./local/node_modules/playwright'));}
const root=fileURLToPath(new URL('../../',import.meta.url));
const file=path.join(root,'index.html'),out=path.join(root,'tools/m12/shots/browser');
fs.mkdirSync(out,{recursive:true});
const url=process.env.RR_URL||pathToFileURL(file).href;
const options={args:['--autoplay-policy=no-user-gesture-required']};
if(process.env.RR_CHROME)options.executablePath=process.env.RR_CHROME;
const browser=await chromium.launch(options);
const errors=[];
async function tab(){
  const p=await browser.newPage({viewport:{width:960,height:540}});
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  return p;
}
try{
  // Exercise the real menus with the ordinary animation loop and no special game flags.
  const page=await tab();
  await page.goto(url);
  const press=async k=>{await page.keyboard.press(k);await page.waitForTimeout(95);};
  await page.waitForFunction(()=>window.G?.state==='title'&&window.bootInfo);
  await press('ArrowRight');await press('ArrowRight');await press('Enter');
  await page.waitForFunction(()=>G.state==='missions');
  for(let i=0;i<11;i++)await press('ArrowRight');
  await page.waitForFunction(()=>G.level===11);
  await page.waitForTimeout(420);
  await page.screenshot({path:out+'/select.png'});
  await press('Enter');await press('ArrowRight');await press('Enter');
  await page.waitForFunction(()=>G.hero===1&&STORY.briefing()?.i===11);
  // the scene into the mission: Enter jumps to its last shot, a second Enter starts
  await page.waitForFunction(()=>STORY.scene()?.f>40);await press('Enter');
  await page.waitForFunction(()=>STORY.scene()?.shot===2&&STORY.scene().t>40);await press('Enter');
  await page.waitForFunction(()=>!STORY.briefing()&&G.intro&&G.state==='play');
  await page.waitForTimeout(1500);
  await page.screenshot({path:out+'/intro.png'});
  await press('Enter');
  await page.waitForFunction(()=>!G.intro&&G.time>30);
  await page.keyboard.down('ArrowRight');await page.keyboard.down('x');
  await page.waitForFunction(()=>G.p.x>=302);
  assert.equal(await page.evaluate(()=>Snd.ac?.state),'running');
  await page.keyboard.up('ArrowRight');await page.keyboard.up('x');
  await press('Enter');
  await page.waitForFunction(()=>L12.s.room?.id===0);
  await press('p');assert.equal(await page.evaluate(()=>G.state),'pause');
  await page.screenshot({path:out+'/map.png'});
  await press('p');
  assert.equal(await page.evaluate(()=>G.state),'play');
  await page.keyboard.down('ArrowDown');await page.waitForFunction(()=>L12.s.room.y>177);
  await page.keyboard.up('ArrowDown');await press('Enter');
  assert.equal(await page.evaluate(()=>!L12.s.room&&!G.freed.size),true);
  console.log('PASS title, mission card, Mathias, briefing, intro, door, swim, pause, return, sound');
  await page.close();
  // Replay the harness pilot with the real renderer and real Web Audio at every update.
  const seed=1,hero=0;
  const r=spawnSync(process.execPath,['tools/harness/harness.mjs','sim','--level','12','--hero',String(hero),
    '--seed',String(seed),'--html',file,'--extra','tools/m8/keys-rec.js','--extra','tools/m8/paint-apart.js'],
    {encoding:'utf8',cwd:root,env:{...process.env,RR_GAME:root},maxBuffer:1<<25});
  assert.equal(r.status,0,r.stderr.slice(-500));
  const result=JSON.parse(r.stdout);
  assert.ok(result.completed&&!result.continues&&!result.errors.length&&!result.warnings.length,JSON.stringify(result));
  const input=JSON.parse(r.stderr.split('\n').find(x=>x.startsWith('KEYS ')).slice(5));
  const p=await tab();
  await p.addInitScript(seed=>{
    window.requestAnimationFrame=()=>0;
    window.nativeRandom=Math.random;
    let a=seed;
    Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
  },seed);
  await p.goto(url);
  await p.evaluate(()=>{
    for(const k of ['init','noise']){
      const original=Snd[k];
      Snd[k]=function(...args){
        const rng=Math.random;Math.random=window.nativeRandom;
        try{return original.apply(this,args);}finally{Math.random=rng;}
      };
    }
  });
  await p.addScriptTag({path:path.join(root,'tools/m8/paint-apart.js')});
  await p.keyboard.press('ShiftLeft');
  await p.evaluate(({hero,rows})=>{
    window.changes=new Map(rows.map(([i,h,t])=>[i,[h,t]]));
    window.shots={};window.tunes=new Set();window.hits=[0,0,0,0,0,0];window.tones=0;
    dbg.onHurt=i=>hits[i]++;
    const snd=Snd.tone;
    Snd.tone=function(...args){if(args[6]===Snd.musBus)window.tones++;return snd.apply(this,args);};
    devStart({level:12,hero});
  },{hero,rows:input.rows});
  for(let start=0;start<input.frames;start+=240){
    await p.evaluate(({start,end})=>{
      const shot=k=>{if(!shots[k])shots[k]=document.getElementById('game').toDataURL();};
      for(let i=start;i<end;i++){
        const change=changes.get(i);
        if(change){
          for(const k in keys)keys[k]=false;
          if(change[0])for(const k of change[0].split(','))keys[k]=true;
          if(change[1])for(const k of change[1].split(','))pressed[k]=true;
        }
        update();for(const k in pressed)delete pressed[k];draw();
        tunes.add(L12.s.mode);
        const b=G.enemies.find(e=>e.active&&ENEMY_TYPES[e.type].boss);
        const visible=!G.big&&!G.warnT&&!G.intro&&!G.banner&&!G.p.dead&&!G.p.inv;
        const room=L12.s.room;
        if(room){
          if(room.t===[92,70,80,89,101,64][room.id])shot('route'+room.id);
          continue;
        }
        if(!G.intro&&G.time>63&&G.p.x>182&&G.section===0&&!G.freed.size)shot('street');
        if(visible&&b?.state==='tell')shot(b.type+'-'+b.act);
        if(visible&&!b&&G.state==='play'&&!G.winT)shot('scene'+G.section);
        if(G.winT===102)shot('free');
      }
    },{start,end:Math.min(start+240,input.frames)});
  }
  const stat=await p.evaluate(()=>({state:G.state,score:G.score,hits,found:G.freed.size,tones,tunes:[...tunes]}));
  console.log(stat);
  assert.equal(stat.state,'win');assert.equal(stat.score,result.score);assert.deepEqual(stat.hits,result.hitsBySection);
  assert.equal(stat.found,6);assert.equal(stat.found,result.freed);assert.ok(stat.tones>0);assert.equal(stat.tunes.length,7);
  assert.equal(await p.evaluate(()=>Object.keys(shots).filter(k=>k.startsWith('route')).length),6);
  for(const [k,v] of Object.entries(await p.evaluate(()=>shots)))fs.writeFileSync(out+'/'+k+'.png',Buffer.from(v.split(',')[1],'base64'));
  assert.deepEqual(errors,[]);
  console.log('PASS built game, Ines replay, six sections and rescue, all '+input.frames+' frames');
}finally{await browser.close();}
