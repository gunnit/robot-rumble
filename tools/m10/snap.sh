#!/bin/bash
# usage: tools/m10/snap.sh "<sim args>" "<frame list, comma separated>" <name>   -> tools/m10/shots/<name>_<frame>.png
# Plays a bot run and saves the picture at the given frames (the harness draws every 15th frame: the picture is the
# next drawn frame at or after each number).
cd "$(dirname "$0")/../.." && export RR_GAME=$PWD
cat > tools/m10/scratch/snap_$3.js <<JS
(() => { const want = [$2], orig = draw; let n = 0;
  draw = function () { orig(); const f = G.time; while (n < want.length && f >= want[n]) { console.log('SNAP ' + want[n] + ' ' + cvs.toBuffer('image/png').toString('base64')); n++; } }; })();
JS
node tools/harness/harness.mjs sim $1 --extra tools/m10/scratch/snap_$3.js 2>&1 | node -e "
const fs=require('fs');let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{let rest=[];for(const l of s.split('\n')){const m=l.match(/SNAP (\d+) (\S+)/);if(m)fs.writeFileSync('tools/m10/shots/$3_'+m[1]+'.png',Buffer.from(m[2],'base64'));else rest.push(l);}
try{const d=JSON.parse(rest.join('\n').slice(rest.join('\n').indexOf('{')));console.log(JSON.stringify({completed:d.completed,state:d.state,errors:d.errors,hits:d.hitsBySection,deaths:d.deaths,cont:d.continues,sec:d.seconds,score:d.score,freed:d.freed,x:d.x,warnings:d.warnings}));}catch(e){console.log(rest.join('\n').slice(0,2000));}});"
