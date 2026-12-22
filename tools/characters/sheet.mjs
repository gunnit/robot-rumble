// Every repainted character in every state it can be in, close up.  node tools/characters/sheet.mjs  -> shots/sheet-*.png
import { boot } from '../mission4/runtime.mjs';
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { createCanvas } = require('../harness/node_modules/@napi-rs/canvas');
const out = process.env.OUT || 'tools/characters/shots/sheet';
fs.mkdirSync('tools/characters/shots', { recursive: true });
const g = boot(1);
g.run("dbg.god=true;devStart({sandbox:'soldier',x:300,hero:0,god:true});G.enemies=[];G.p.x=330;G.p.y=232;G.cam.x=300;");
// [label, zoom, code]: the code draws with its feet at (0, 0) = world (540, 232)
const E = (t, o) => `ENEMY_TYPES.${t}.draw(Object.assign(makeEnemy({t:'${t}',x:540}),{y:232,facing:1,t:40},${o}))`;
const H = (i, o) => `drawHero(HEROES[${i}],540,232,1,Object.assign({pose:'idle',t:20,aim:'fwd'},${o}))`;
const M = (t, o) => `(()=>{const e={type:'${t}',x:540,y:232,t:40,facing:-1,hitT:0,max:${t === 'photoFinish' ? 7 : 4},hp:3,clock:20,frames:[],waves:[],spools:[],queue:[],lock:{at:300},mark:470,shot:'stamp',phase:'walk'};Object.assign(e,${o});ENEMY_TYPES.${t}.draw(e)})()`;
const pages = {
  heroes: [], m1: [], m2: [], derby: []
};
for (const i of [0, 1]) {
  for (const [n, o] of [['idle', '{}'], ['blink', '{t:190}'], ['empty', '{empty:true}'], ['run0', "{pose:'run',t:0}"], ['run2', "{pose:'run',t:6}"], ['run4', "{pose:'run',t:12}"], ['run6', "{pose:'run',t:18}"], ['jump', "{pose:'jump',vy:-3}"],
    ['fall', "{pose:'jump',vy:3}"], ['crouch', "{pose:'crouch'}"], ['up', "{aim:'up',muzzle:3}"], ['down', "{pose:'jump',aim:'down'}"], ['knife', '{knife:8}'], ['hmg', "{weapon:'hmg',muzzle:3}"], ['hurt', "{pose:'jump',rot:-0.8}"]]) pages.heroes.push([n, 4, H(i, o)]);
}
pages.m1 = [['soldier', 3, E('soldier', '{}')], ['walk', 3, E('soldier', '{moving:true,t:9}')], ['aim', 3, E('soldier', "{state:'aim',st:20}")], ['hit', 3, E('soldier', '{hitT:3}')], ['drone', 3, E('drone', '{y:215}')], ['drone bomb', 3, E('drone', '{y:215,cd:10}')],
  ['dangler', 3, E('dangler', "{y:215,state:'hang'}")], ['dangler aim', 3, E('dangler', "{y:215,state:'aim',st:20,facing:-1}")], ['nestgun', 3, E('nestgun', '{}')], ['nestgun mg', 3, E('nestgun', '{mgT:20,facing:-1}')], ['basher', 3, E('basher', "{state:'walk'}")], ['basher aim', 3, E('basher', "{state:'aim',st:20,facing:-1}")],
  ['basher sleep', 3, E('basher', "{state:'walk',sleep:1}")], ['buzzwheel', 3, E('buzzwheel', "{state:'roll',rot:0.3}")], ['tank', 1.6, E('tank', '{}')], ['tank open', 1.6, E('tank', '{gift:1,open:20,facing:-1}')], ['copter', 1.6, E('cratecopter', '{y:180}')], ['copter bare', 1.6, E('cratecopter', "{y:180,cargo:null,tilt:0.15,look:2}")],
  ...['tied', 'free', 'salute', 'run', 'stand'].map(s => ['pow ' + s, 3, `POW_KINDS.human.draw({x:540,y:232,t:${s === 'free' ? 6 : 47},state:'${s}'})`]), ['scrap head', 4, "spr(L1K.ROBOT_HEAD,530,215)"]];
const L2 = (t, o) => E(t, o);
pages.m2 = [['ziptail', 3, L2('ziptail', '{y:210}')], ['ziptail aim', 3, L2('ziptail', "{y:210,state:'aim',rx:520,ry:232,hx:540}")], ['perch', 3, L2('hootbot', "{y:210,state:'perch'}")], ['warn', 3, L2('hootbot', "{y:210,state:'warn'}")], ['swoop', 3, L2('hootbot', "{y:210,state:'swoop',st:20}")], ['back', 3, L2('hootbot', "{y:210,state:'back'}")], ['back2', 3, L2('hootbot', "{y:210,state:'back',t:43}")],
  ['mound', 3, L2('digger', "{state:'mound',mx:540}")], ['digger pop', 3, L2('digger', "{state:'pop',st:20,mx:540}")], ['digger half', 3, L2('digger', "{state:'pop',st:3,mx:540}")], ['digger hit', 3, L2('digger', "{state:'pop',st:20,mx:540,hitT:3}")], ['scarebot sleep', 3, L2('scarebot', "{y:232,hx:540}")], ['scarebot warn', 3, L2('scarebot', "{y:232,hx:540,state:'warn'}")], ['scarebot hop', 3, L2('scarebot', "{y:200,hx:540,state:'hop',st:12}")], ['scarebot stuck', 3, L2('scarebot', "{y:232,hx:540,state:'stuck'}")]];
pages.derby = [['corny', 3, E('corny', '{y:232}')], ['corny tell', 3, E('corny', "{y:232,state:'tell',facing:-1}")], ['shutterbug', 3, E('shutterbug', '{y:215}')], ['shutterbug aim', 3, E('shutterbug', "{y:215,state:'aim',facing:-1}")], ['springfin up', 3, E('springfin', "{y:215,mx:540,state:'leap1',st:5}")], ['springfin down', 3, E('springfin', "{y:215,mx:540,state:'leap1',st:22}")],
  ['peeper', 3, E('peeper', "{y:215,state:'quiet'}")], ['peeper warn', 3, E('peeper', "{y:215,state:'warn'}")], ['reel', 3, E('derbyReel', '{}')], ['reel tell', 3, E('derbyReel', "{phase:'tell',facing:-1}")], ['barrier', 3, E('derbyBarrier', '{}')], ['ticket roll', 3, E('derbyTicketRoll', '{dir:-1,airborne:false,y:232}')],
  ['egg cart', 3, 'DerbyArt.cart(540,232,1)'], ['egg peek', 3, 'DerbyArt.egg(540,232,true,0.1,true)'], ['bell', 3, 'DerbyArt.bell(540,220,1.2)'],
  ['punch', 1.6, M('ticketPunch', '{}')], ['punch stamp', 1.6, M('ticketPunch', "{phase:'reset',hp:2}")], ['punch open', 1.6, M('ticketPunch', "{phase:'open',hp:1}")], ['camera', 1.6, M('photoFinish', '{hp:7}')], ['camera reset', 1.6, M('photoFinish', "{phase:'reset',hp:4}")], ['camera open', 1.6, M('photoFinish', "{phase:'open',hp:2}")],
  ['organ', 1.6, E('bellows', "{x:510,gy:232,state:'wait'}")], ['organ pipe', 1.6, E('bellows', "{x:510,gy:232,state:'pipe',pipe:2,st:10}")], ['organ open', 1.6, E('bellows', "{x:510,gy:232,state:'open'}")]];
const only = process.argv[2];
for (const [name, L] of Object.entries(pages)) {
  if (only && only !== name) continue;
  const COL = name === 'heroes' ? 8 : 6, CW = 1500 / COL, CH = CW * (name === 'heroes' ? 1.1 : name === 'derby' ? 1.05 : 0.82), c = createCanvas(1500, Math.ceil(L.length / COL) * CH), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  L.forEach(([label, z, code], k) => {
    g.run(`FLASH=false;GLINT=0;G.t=40;G.cam.x=300;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#86adb8';ctx.fillRect(0,0,480,270);ctx.fillStyle='#64824f';ctx.fillRect(0,232,480,38);globalThis.ERR='';ctx.save();ctx.translate(-300,0);try{${code}}catch(e){globalThis.ERR=e.stack.split('\\n').slice(0,3).join(' ')}ctx.restore();`);
    const er = g.run('ERR'); if (er) console.log(name, label, er);
    const w = CW / z, h = CH / z, cx = (k % COL) * CW, cy = Math.floor(k / COL) * CH;
    x.drawImage(g.canvas, 240 - w / 2, 246 - h, w, h, cx, cy, CW - 2, CH - 2); x.fillStyle = '#0008'; x.fillRect(cx, cy, label.length * 7 + 8, 15); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(label, cx + 4, cy + 11);
  });
  fs.writeFileSync(`${out}-${name}.png`, c.toBuffer('image/png'));
}
