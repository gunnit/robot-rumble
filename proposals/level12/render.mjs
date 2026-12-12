import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {boot} from '../../tools/mission4/runtime.mjs';
const dir=fileURLToPath(new URL('.',import.meta.url));
const e=boot(12,process.env.RR_HTML);
for(const name of ['harbour','cast','scenes','dragon'])e.run(fs.readFileSync(dir+name+'.js','utf8'));
const names=Object.keys(e.get('Parade.scenes'));
const picked=process.argv.slice(2);
const levels=e.get('LEVELS'),n=levels.length;
for(const name of (picked.length?picked:names)){
  const s=e.get('Parade.scenes')[name];
  if(!s)throw Error('Unknown view '+name);
  e.get('Parade.stage')(name);
  e.start(n+1,201.6,s.hero,true);
  e.step(58);
  e.shot(dir+name+'.png');
  if(e.errors.length||e.warnings.length)throw Error([...e.errors,...e.warnings].join('\n'));
  console.log(name,s.title);
  levels.pop();
}
