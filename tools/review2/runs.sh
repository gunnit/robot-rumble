#!/bin/bash
# bash tools/review2/runs.sh <mission> <first seed> <last seed> [tag]: the jittered never-dodging bot with the probe,
# one summary line per run (won, seconds, hits, hits by area, lives lost, continues, boss fight seconds, errors)
cd "$(dirname "$0")/../.." && export RR_GAME="$PWD"
L=$1; A=$2; B=$3; T=${4:-run}; O=tools/review2/work/runs; mkdir -p $O
for s in $(seq $A $B); do (node tools/harness/harness.mjs sim --level $L --hero $((s % 2)) --seed $s --frames 60000 --extra tools/m8/jitter.js --extra tools/review2/probe.js > $O/$T-l$L-s$s.json 2>/dev/null) & if [ $(((s - A + 1) % 8)) = 0 ]; then wait; fi; done; wait
node -e "
const fs=require('fs');const out=[];for(let s=$A;s<=$B;s++){let j;try{j=JSON.parse(fs.readFileSync('$O/$T-l$L-s'+s+'.json','utf8'))}catch(e){console.log('seed',s,'NO RESULT');continue}
const w=(j.warnings||[]).map(x=>String(x.message||x)).filter(x=>x.includes('RV2'));const r=w.length?JSON.parse(w[w.length-1].slice(w[w.length-1].indexOf('RV2')+3)):{};
const h=j.hitsBySection.reduce((a,b)=>a+b,0);out.push({s,h,t:j.seconds,c:j.continues});
console.log('seed',s,j.completed?'won':'LOST',j.seconds+'s','hits',h,JSON.stringify(j.hitsBySection),'lives',j.deaths,'cont',j.continues,'boss',r.boss&&r.boss.secs,'err',j.errors.length);}
const med=a=>{a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
console.log('MEDIAN time',med(out.map(o=>o.t)),'hits',med(out.map(o=>o.h)),'continues total',out.reduce((a,o)=>a+o.c,0));"
