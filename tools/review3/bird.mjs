// probe: a bird of Mission 1 before and after the hero runs at it
import { boot } from '../mission4/runtime.mjs';
const h = boot(1, null); h.start(1, 587 - 190, 0, true); h.run('dbg.god=true'); let n = 0; while (h.run('G.intro') && n++ < 1500) h.step(1);
h.step(40); h.run('G.enemies=[];G.pows=[];draw()'); h.shot('tools/review3/shots/bird-0.png');
for (let i = 0; i < 62; i++) { h.run('G.enemies=[];G.eb=[];draw()'); h.step(1, ['right']); }
h.shot('tools/review3/shots/bird-1.png'); console.log(h.errors);
