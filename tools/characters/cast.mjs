// The whole cast on one sheet per chunk: every ENEMY_TYPES entry on a flat ground, idle.  node tools/characters/cast.mjs [out-prefix]
import { boot } from '../mission4/runtime.mjs';
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { createCanvas } = require('../harness/node_modules/@napi-rs/canvas');
const out = process.argv[2] || 'tools/characters/shots/cast';
const g = boot(1), names = g.run('Object.keys(ENEMY_TYPES)').filter(n => n !== '?');
const S = 3, CW = 200, CH = 150, COL = 6, ROW = 5;
let c, x, k = 0, page = 0; const bad = [];
const flush = () => { if (c) fs.writeFileSync(`${out}-${page++}.png`, c.toBuffer('image/png')); };
for (const n of names) {
  if (k % (COL * ROW) === 0) { flush(); c = createCanvas(CW * COL * 1.5, CH * ROW * 1.5); x = c.getContext('2d'); x.imageSmoothingEnabled = false; }
  try {
    g.run(`dbg.god=true;devStart({sandbox:'soldier',x:300,hero:0,god:true});G.enemies=[];G.p.x=330;G.cam.x=300;
      var E=makeEnemy({t:${JSON.stringify(n)},x:300+240});E.active=true;E.y=E.y||232;G.enemies=[E];`);
    try { g.run('for(let i=0;i<40;i++)update()'); } catch (e) {}
    g.run(`FLASH=false;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#7fa8b8';ctx.fillRect(0,0,480,270);ctx.fillStyle='#5b7a4a';ctx.fillRect(0,232,480,38);
      var B={x:E.x-10,y:E.y-20,w:20,h:20};try{B=ebox(E)}catch(e){}
      ctx.save();ctx.translate(240-Math.round(B.x+B.w/2),200-Math.round(B.y+B.h));try{ENEMY_TYPES[${JSON.stringify(n)}].draw(E)}catch(e){globalThis.ERR=String(e)}ctx.restore();`);
    const b = g.run('[B.w,B.h]'), z = Math.max(b[0], b[1]) > 85 ? 1 : Math.max(b[0], b[1]) > 45 ? 1.5 : 3;
    const cx = (k % COL) * 300, cy = Math.floor(k / COL) % ROW * 225, sw = 300 / z, sh = 210 / z;
    x.drawImage(g.canvas, 240 - sw / 2, Math.max(0, 200 - sh * 0.88), sw, sh, cx, cy, 298, 210);
    x.fillStyle = '#000'; x.fillRect(cx, cy + 210, 300, 15); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(`${n} x${z}`, cx + 4, cy + 222);
  } catch (e) { bad.push(n + ': ' + e.message.slice(0, 80)); }
  k++;
}
flush(); console.log(names.length, 'types', page, 'pages', bad);
