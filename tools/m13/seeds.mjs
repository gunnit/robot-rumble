// Many full runs of Mission 13 with the pilot, four at a time.   node tools/m13/seeds.mjs [runs] [dodge 0|1] [doors] [from]
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
const run=promisify(execFile),root=fileURLToPath(new URL('../../',import.meta.url));
const n=+process.argv[2]||8,dodge=process.argv[3]||'0',doors=process.argv[4]||'0123',from=process.argv[5]||'0',all=[];
let next=1;
await Promise.all([1,2,3,4].map(async()=>{ while(next<=n){ const seed=next++;
  const {stdout}=await run(process.execPath,['tools/m13/pilot.mjs',String(seed),dodge,doors,from],{cwd:root,env:{...process.env,RR_GAME:process.env.RR_GAME||root}});
  const r=JSON.parse(stdout.split('\n').find(l=>l[0]==='{')); all.push(r);
  console.log(seed,r.state,r.seconds+'s','hits',r.total,r.hits.join('/'),'time',r.times,'falls',r.deaths,'continues',r.continues,'freed',r.freed,'errors',r.errors);
  if(r.state!=='win'||r.errors)process.exitCode=1; } }));
const med=f=>{const a=all.map(f).sort((x,y)=>x-y);return (a[(n-1)>>1]+a[n>>1])/2;};
const by={}; for(const r of all)for(const k in r.by)by[k]=(by[k]||0)+r.by[k];
console.log('wins',all.filter(r=>r.state==='win').length,'of',n,'| median seconds',med(r=>r.seconds),'hits',med(r=>r.total),'falls',med(r=>r.deaths),'| hit by',JSON.stringify(by));
