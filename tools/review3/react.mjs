// shots of the ground's reactions: the hero runs right at one place per zone (draw() every step feeds the lists)
import { boot } from '../mission4/runtime.mjs';
const SPOTS = [[1, 400, 'm1-grass'], [2, 500, 'm2-home'], [2, 1900, 'm2-leaves'], [2, 3300, 'm2-puddle'], [2, 4800, 'm2-petals'], [3, 2700, 'm3-grass'], [7, 900, 'm7-quay'], [8, 500, 'm8-grass'], [10, 600, 'm10-snow'], [12, 500, 'm12-confetti']];
for (const [lv, x, name] of SPOTS) {
  const g = boot(lv, null); g.start(lv, x, 0, true); g.run('dbg.god=true'); let n = 0;
  while (g.run('G.intro') && n++ < 1500) g.step(1);
  for (let i = 0; i < 70; i++) { g.run('G.enemies=[];G.eb=[];draw()'); g.step(1, ['right']); }
  g.run('G.texts=[];G.banner=null;G.big=null;G.fx=[]'); g.step(1, ['right']);
  g.shot('tools/review3/shots/react-' + name + '.png');
  const c = g.canvas, a = c.getContext('2d').getImageData(0, 0, 480, 270).data.slice(); g.run('dbg.noLife=true;draw();dbg.noLife=false');
  const b = c.getContext('2d').getImageData(0, 0, 480, 270).data; let px = 0, y0 = 999, y1 = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { px++; const y = Math.floor(i / 1920); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  console.log(name, 'changed', px, 'rows', y0, y1, 'feet', g.run('Math.round(G.p.y)+" ground "+Math.round(groundAt(G.p.x))'), g.run('Math.round(G.p.x)+" "+G.p.onGround+" "+G.p.vx'), g.errors.slice(0, 1));
}
