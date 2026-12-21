import { boot } from '../mission4/runtime.mjs';
const g = boot(1, process.argv[2] || null), T = process.argv[3] || 'fx', G = g.get('G');
g.start(1, 400, 0, true); g.run('dbg.god=true;G.enemies=[]'); g.step(30);
g.step(3, ['fire']); g.step(2); g.step(2, ['fire']);
g.run('boom(G.p.x+70,G.p.y-30,1.2);boom(G.p.x+130,G.p.y-14,0.8)'); g.step(7);
g.shot('tools/review3/shots/' + T + '-a.png'); g.step(10); g.shot('tools/review3/shots/' + T + '-b.png');
console.log(g.errors);
