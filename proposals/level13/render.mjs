// Renders the mock frames: RR_GAME=$PWD node proposals/level13/render.mjs [scene ...]
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {boot} from '../../tools/mission4/runtime.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const e=boot(13);e.run(fs.readFileSync(dir+'kit.js','utf8').replace('var M13P','globalThis.M13P').replace(/\bM13P\b/g,'globalThis.M13P').replace(/globalThis\.globalThis\./g,'globalThis.'));
const levels=e.get('LEVELS'),n=levels.length,pick=process.argv.slice(2);
for(const name of pick.length?pick:Object.keys(e.get('globalThis.M13P.scenes'))){
  const s=e.get('globalThis.M13P.scenes')[name];
  e.get('globalThis.M13P.stage')(name);e.start(n+1,201.6,s.hero,true);e.step(58);e.shot(dir+name+'.png');levels.pop();
  console.log(name,e.errors.splice(0).slice(0,2),e.warnings.splice(0).slice(0,2),e.run('globalThis.M13P.err||""'));
}
process.exit(0);
