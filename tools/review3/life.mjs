// probe: how much of the picture the air life of Missions 1 to 5 changes (pixels that differ with it off)
import { boot } from '../mission4/runtime.mjs';
const SPOTS = { 1: [300, 2000, 3400, 4600], 2: [300, 1800, 4700], 3: [600, 2800, 4300], 4: [600, 3600], 5: [400, 2200, 3800] };
for (const lv of [1, 2, 3, 4, 5]) for (const x of SPOTS[lv]) {
  const g = boot(lv, null); g.start(lv, x, 0, true); g.step(140);
  g.run('G.enemies=[];G.eb=[];G.pb=[];G.fx=[];G.texts=[];draw()');
  const c = g.canvas, a = c.getContext('2d').getImageData(0, 0, 480, 270).data.slice();
  g.run('dbg.noLife=true;draw();dbg.noLife=false');
  const b = c.getContext('2d').getImageData(0, 0, 480, 270).data; let n = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
  console.log(lv, x, 'pixels changed', n, g.errors.length ? g.errors[0] : '');
}
