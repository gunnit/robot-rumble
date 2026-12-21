// shots of Coral Kingdom's reactive sea life: the hero swims a little at four places
import { boot } from '../mission4/runtime.mjs';
const SPOTS = [[500, 'garden'], [2150, 'kelp'], [2700, 'kelp2'], [5400, 'deep']];
for (const [x, name] of SPOTS) {
  const g = boot(4, null); g.start(4, x, 0, true); g.run('dbg.god=true'); g.step(60);
  g.run('G.p.y=170;G.enemies=[]'); for (let i = 0; i < 80; i++) { g.run('G.p.y=Math.min(G.p.y,190-Math.sin(G.t/12)*20);G.p.vy=0'); g.step(1, ['right']); }
  g.run('G.texts=[];G.banner=null;G.big=null'); g.step(1, ['right']);
  g.shot('tools/review3/shots/coral-' + name + '.png'); console.log(name, g.run('Math.round(G.p.x)+","+Math.round(G.p.y)'), g.errors);
}
