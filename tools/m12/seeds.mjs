import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const run=promisify(execFile),n=Number(process.argv[2]||12),results=[];
let next=1;
async function worker(){
  while(next<=n){
    const seed=next++;
    const mode=['both','first','second','reverse'][Math.floor((seed-1)/2)%4];
    const args=['tools/harness/harness.mjs','sim','--level','12','--hero',String(seed%2),'--seed',String(seed),'--parade',mode,'--extra','tools/m8/jitter.js'];
    if(process.env.RR_HTML)args.push('--html',process.env.RR_HTML);
    const {stdout}=await run(process.execPath,args,{cwd:root,env:{...process.env,RR_GAME:root}});
    const r=JSON.parse(stdout),hits=r.hitsBySection.reduce((a,b)=>a+b,0);
    console.log(seed,mode,r.state,r.seconds,hits,r.hitsBySection.join('/'),r.deaths,r.continues,r.freed,r.x,r.errors,r.warnings);
    results.push({...r,hits});
    if(!r.completed||r.freed!==(['first','second'].includes(mode)?3:6)||r.errors.length||r.warnings.length)process.exitCode=1;
  }
}
await Promise.all([worker(),worker(),worker(),worker()]);
const median=k=>{
  const a=results.map(r=>r[k]).sort((a,b)=>a-b);
  return (a[(n-1)>>1]+a[n>>1])/2;
};
console.log('Wins',results.filter(r=>r.completed).length,'of',n,'median seconds',median('seconds'),'hits',median('hits'),
  'max hits',Math.max(...results.map(r=>r.hits)),'runs with continues',results.filter(r=>r.continues).length);
