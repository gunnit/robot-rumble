import { boot } from '../mission4/runtime.mjs';
const g = boot(8, null); g.start(8, 150, 0, true); g.step(10);
console.log(g.run('L8.AREAS[0].layers.length'), g.run('String(L8.AREAS[0].live).slice(0,80)'), g.run('typeof hsh'), g.errors, g.warnings && g.warnings.slice(0,3));
g.run('var __n=0;{const l=L8.AREAS[0].live;L8.AREAS[0].live=function(c,a){__n++;globalThis.__a=a;return l.call(this,c,a)}}'); g.step(5); g.run('draw()'); console.log('calls', g.run('__n'), g.run('globalThis.__a'), g.run('G.cam.x'));
