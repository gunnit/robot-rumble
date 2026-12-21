import { boot } from '../mission4/runtime.mjs';
const g = boot(2, null), G = g.get('G');
g.start(2, 3000, 0, true); g.step(30); g.run('G.warnT=120;G.big=null;G.banner=null'); g.step(8); g.shot('tools/review3/shots/warn-a.png');
g.run('G.warnT=0;G.big={s:"MISSION 2 START!",t:60}'); g.step(2); g.shot('tools/review3/shots/warn-b.png'); console.log(g.errors);
