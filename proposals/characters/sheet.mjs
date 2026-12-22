// Before/after sheets of the characters proposal: node proposals/characters/sheet.mjs [out folder]
import { boot } from '../../tools/mission4/runtime.mjs';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2] || here;
const { createCanvas } = createRequire(import.meta.url)('../../tools/harness/node_modules/@napi-rs/canvas');
const load = (g, ...fs_) => { for (const f of fs_) g.run(fs.readFileSync(path.join(here, f), 'utf8').replace('const CHR = {};', 'var CHR = {};')); };
const sheet = (w, h) => { const c = createCanvas(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const save = (c, n) => fs.writeFileSync(path.join(out, n), c.toBuffer('image/png'));

// ---- sheet 1: close-ups, the game's own drawing on the left, the draft on the right ----
{
  const g = boot(1); load(g, 'draft-heroes.js', 'draft-robots.js');
  g.run(`devStart({level:1,x:300,hero:0,god:true});ctx.setTransform(1,0,0,1,0,0);
    var bg=(y0,y1,l='#7d93a6',r='#8fb7a4')=>{ctx.fillStyle=l;ctx.fillRect(0,y0,240,y1-y0);ctx.fillStyle=r;ctx.fillRect(240,y0,240,y1-y0);};
    var floor=(x,y,w,c='rgba(20,30,40,0.25)')=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,2);};`);
  const [c, x] = sheet(1920, 1880);
  // heroes (270 rows)
  g.run(`bg(0,190);ctx.fillStyle='#1a1a26';ctx.fillRect(0,0,480,17);text('NOW',120,5,'#c3cdd8',1,'center');text('PROPOSED',360,5,'#ffe066',1,'center');
    var POSES=[['idle','fwd',{}],['run','fwd',{t:2}],['jump','fwd',{}],['crouch','fwd',{}],['idle','up',{muzzle:2}]];
    [0,1].forEach(h=>[0,1].forEach(n=>POSES.forEach((p,i)=>{const X=24+n*240+i*46,Y=72+h*54;floor(n*240,Y,240);(n?CHR.drawHero:drawHero)(HEROES[h],X,Y,1,{pose:p[0],aim:p[1],t:20,muzzle:0,...p[2]});})));
    ctx.fillStyle='#8fb7a4';ctx.fillRect(0,130,480,60);ctx.fillStyle='#1a1a26';ctx.fillRect(0,130,480,11);text('THE NEW RUN: 8 STEPS (6 BEFORE), BENDING KNEES, HAIR THAT FLIES',240,132,'#ffe066',1,'center');floor(0,186,480);
    for(let i=0;i<8;i++)CHR.drawHero(HEROES[i%2],32+i*59,186,1,{pose:'run',t:i*3,aim:'fwd',muzzle:0});`);
  x.drawImage(g.canvas, 0, 0, 480, 190, 0, 0, 1920, 760);
  // robots (280 rows, in two shots)
  g.run(`var OLD=(t,e)=>ENEMY_TYPES[t].draw(e),R2=CHR.robots,B={hitT:0,vx:0,facing:-1,t:25,st:0,state:'',kernels:[],turn:0,cd:20,tread:0,recoil:0,rope:0,tilt:0,look:-1,cargo:'crate'};
    G.p.x=-100;ctx.fillStyle='#1a1a26';ctx.fillRect(0,0,480,270);
    var CELL=(x0,w,y0,h,name,t,f,dy,ox=0,o={})=>{ctx.fillStyle='#7d93a6';ctx.fillRect(x0+1,y0,w/2-1,h);ctx.fillStyle='#8fb7a4';ctx.fillRect(x0+w/2,y0,w/2-1,h);text(name,x0+w/2,y0-10,'#ffe066',1,'center');
      const e={...B,type:t,y:y0+dy,...o};OLD(t,{...e,x:x0+w/4+ox});f({...e,x:x0+w*3/4+ox});};
    CELL(0,120,14,62,'TIN SOLDIER','soldier',R2.drawSoldier,52);CELL(120,120,14,62,'DRONE','drone',R2.drawDrone,44);
    CELL(240,120,14,62,'ZIPTAIL','ziptail',R2.drawZiptail,50);CELL(360,120,14,62,'CORNY','corny',R2.drawCorny,58,-4);
    CELL(0,240,92,74,'IRON RAM (MINI-BOSS)','tank',R2.drawTank,64,4);CELL(240,240,92,74,'CRATECOPTER (MINI-BOSS)','cratecopter',R2.drawCopter,28);`);
  x.drawImage(g.canvas, 0, 0, 480, 168, 0, 760 + 24, 1920, 672);
  x.fillStyle = '#1a1a26'; x.fillRect(0, 760, 1920, 24);
  const [c2, x2] = sheet(1920, 1456); x2.drawImage(c, 0, 0); save(c2, 'sheet-1-close-ups.png');
  if (g.errors.length) console.log(g.errors);
}

// ---- sheet 2: the same moments of the real game, now and with the draft ----
{
  const shots = [
    { lv: 1, x: 330, hero: 0, n: 150, name: 'MISSION 1: ROBOT JUNGLE' },
    { lv: 1, x: 3720, hero: 1, boss: 'tank', n: 200, name: 'MISSION 1: IRON RAM' },
    { lv: 1, x: 2460, hero: 0, boss: 'cratecopter', n: 200, name: 'MISSION 1: CRATECOPTER' },
    { lv: 2, zip: 1, hero: 1, n: 60, name: 'MISSION 2: VIGO HILLS' }
  ];
  const [c, x] = sheet(1920, (540 + 26) * shots.length);
  x.fillStyle = '#1a1a26'; x.fillRect(0, 0, c.width, c.height);
  shots.forEach((s, r) => [0, 1].forEach(n => {
    const g = boot(7); if (n) load(g, 'draft-heroes.js', 'draft-robots.js', 'draft-install.js');
    const at = s.zip ? g.run(`LEVELS[1].spawns.find(q=>q.t==='ziptail').x-330`) : s.x;
    g.start(s.lv, at, s.hero, true); if (s.boss) { for (let i = 0; i < 900 && !g.run(`G.enemies.some(e=>e.type==='${s.boss}')`); i++) { g.step(1, ['right']); g.run(`for(const e of G.enemies)if(e.type!=='${s.boss}'&&e.active)e.dead=true`); } } g.step(s.n, []); g.step(9, ['right', 'fire']); g.run('G.texts=[];G.banner=null;G.big=null;G.warnT=0');
    g.get('draw')(); const y = r * 566;
    x.drawImage(g.canvas, 0, 0, 480, 270, n * 964, y + 26, 956, 538);
    g.run(`ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#1a1a26';ctx.fillRect(0,0,480,13);text(${JSON.stringify(s.name + (n ? ' - PROPOSED' : ' - NOW'))},240,3,${n ? "'#ffe066'" : "'#c3cdd8'"},1,'center')`);
    x.drawImage(g.canvas, 0, 0, 480, 13, n * 964, y, 956, 26);
    if (g.errors.length) console.log(s.name, n, g.errors);
  }));
  save(c, 'sheet-2-in-the-game.png');
}
