#!/bin/bash
# usage: tools/m10/run.sh "<sim args>" [log]   -> one line of JSON for the run; with "log": every hit the hero takes
# (frame, place, the robots near him) and every change of the King's state before it.
cd "$(dirname "$0")/../.." && export RR_GAME=$PWD
EXTRA=""; [ "$2" = "log" ] && EXTRA="--extra tools/m10/hitlog.js"; [ -n "$3" ] && EXTRA="$EXTRA --extra $3"
node tools/harness/harness.mjs sim $1 $EXTRA 2>&1 | node -e "
let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const rest=[];for(const l of s.split('\n')){if(l.startsWith('LOG '))console.log(l.slice(4));else rest.push(l);}
const j=rest.join('\n');try{const d=JSON.parse(j.slice(j.indexOf('{')));console.log(JSON.stringify({completed:d.completed,state:d.state,errors:d.errors,hits:d.hitsBySection,deaths:d.deaths,cont:d.continues,sec:d.seconds,score:d.score,freed:d.freed,x:d.x,warnings:d.warnings}));}catch(e){console.log(j.slice(0,3000));}});"
