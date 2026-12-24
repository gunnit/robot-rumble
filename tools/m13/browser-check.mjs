// Mission 13 in the built index.html, in Chromium, with sound: node tools/m13/browser-check.mjs
//   1 the real menus: title, mission card, hero, briefing, opening, first steps (real time; the longest frame is printed)
//   2 the pilot's whole run replayed key by key with the real painter: same score, same hits, no errors
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {boot} from '../mission4/runtime.mjs';
import {play} from './pilot.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=fileURLToPath(new URL('../../',import.meta.url)),file=path.join(root,'index.html'),out=path.join(root,'tools/m13/shots/browser');
fs.mkdirSync(out,{recursive:true});
const url=process.env.RR_URL||pathToFileURL(file).href,options={args:['--autoplay-policy=no-user-gesture-required']};
if(process.env.RR_CHROME)options.executablePath=process.env.RR_CHROME;
const browser=await chromium.launch(options),errors=[];
const tab=async()=>{const p=await browser.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});return p;};
async function menus(){
  const page=await tab();await page.goto(url);
  const press=async k=>{await page.keyboard.press(k);await page.waitForTimeout(95);};
  await page.waitForFunction(()=>window.G?.state==='title'&&window.bootInfo);
  await press('ArrowRight');await press('ArrowRight');await press('Enter');await page.waitForFunction(()=>G.state==='missions');
  for(let i=0;i<12;i++)await press('ArrowRight');
  await page.waitForFunction(()=>G.level===12);await page.waitForTimeout(420);await page.screenshot({path:out+'/select.png'});
  await press('Enter');await press('ArrowRight');await press('Enter');
  await page.waitForFunction(()=>G.hero===1&&STORY.briefing()?.i===12);await page.waitForTimeout(5000);await page.screenshot({path:out+'/briefing.png'});
  await press('Enter');await page.waitForFunction(()=>!STORY.briefing()&&G.intro);await page.waitForTimeout(3000);await page.screenshot({path:out+'/opening.png'});
  await press('Enter');await page.waitForFunction(()=>!G.intro&&G.time>10);
  await page.evaluate(()=>{window.long=[];let a=performance.now();const f=()=>{const b=performance.now();window.long.push(b-a);a=b;requestAnimationFrame(f);};requestAnimationFrame(f);});
  await page.keyboard.down('ArrowRight');await page.keyboard.down('x');await page.waitForFunction(()=>G.p.x>=420);
  assert.equal(await page.evaluate(()=>Snd.ac?.state),'running');
  console.log('PASS menus, briefing, opening, first steps, sound; longest frames (ms)',await page.evaluate(()=>long.sort((a,b)=>b-a).slice(0,4).map(Math.round)));
  await page.close();
}
async function replay(){
  const e=boot(1,file),rec=[];e.get('keys');
  e.run('window.__rec=[];{const u=update;update=function(){__rec.push([Object.keys(keys).filter(k=>keys[k]).join(),Object.keys(pressed).filter(k=>pressed[k]).join()]);u();};}');
  const r=play(e,{seed:1,hero:0,dodge:1});rec.push(...e.get('__rec'));
  assert.ok(r.state==='win'&&!e.errors.length,JSON.stringify(r));
  const p=await tab();
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.nativeRandom=Math.random;let a=1;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};});
  await p.goto(url);
  await p.evaluate(()=>{for(const k of ['init','noise']){const o=Snd[k];Snd[k]=function(...a){const q=Math.random;Math.random=window.nativeRandom;try{return o.apply(this,a);}finally{Math.random=q;}};}});
  await p.addScriptTag({path:path.join(root,'tools/m8/paint-apart.js')});await p.keyboard.press('ShiftLeft');
  await p.evaluate(()=>{window.shots={};window.slow=[];window.hurt=0;dbg.onHurt=()=>hurt++;devStart({level:13,x:100,hero:0,god:false});});
  for(let s=0;s<rec.length;s+=300)await p.evaluate(({rows,s})=>{
    const shot=k=>{if(!shots[k])shots[k]=document.getElementById('game').toDataURL();};
    rows.forEach(([h,t],i)=>{
      for(const k in keys)keys[k]=false;for(const k of h.split(','))if(k)keys[k]=true;for(const k of t.split(','))if(k)pressed[k]=true;
      const a=performance.now();update();for(const k in pressed)delete pressed[k];draw();const d=performance.now()-a;if(d>50)slow.push([s+i,G.section,Math.round(d)]);
      const S=L13.s,b=G.enemies.find(q=>q.type==='count13');
      if(S.room&&S.room.t===90)shot('room'+S.room.i);if(!G.banner&&!G.big&&!S.room&&!b&&G.p.onGround)shot('area'+G.section);if(G.p.ride&&S.chains===2)shot('flight');if(b?.state==='tell'&&b.st===40)shot('count'+b.act+b.move);if(S.scene?.t===30)shot('end'+S.scene.k);
    });
  },{rows:rec.slice(s,s+300),s});
  const st=await p.evaluate(()=>({state:G.state,score:G.score,freed:G.freed.size,slow:slow.sort((a,b)=>b[2]-a[2]).slice(0,8),n:slow.length}));
  console.log(JSON.stringify(st));
  assert.equal(st.state,'win');assert.equal(st.score,r.score);assert.equal(st.freed,7);
  for(const [k,v] of Object.entries(await p.evaluate(()=>shots)))fs.writeFileSync(out+'/'+k+'.png',Buffer.from(v.split(',')[1],'base64'));
  console.log('PASS the whole mission, '+rec.length+' frames, same score as the pilot');
}
try{await Promise.all([menus(),replay()]);assert.deepEqual(errors,[]);}finally{await browser.close();}
process.exit(0);
