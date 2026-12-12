#!/bin/bash
# The review's measurement sweep: the never-dodging harness bot through every mission on several seeds, with
# tools/review2/probe.js. One JSON per run in tools/review2/work/sims/.  bash tools/review2/sweep.sh [seeds=8] [jobs=8]
# Each land mission: seeds 1..N started 0-41 frames late (tools/m8/jitter.js), hero = seed % 2, plus plain seed 1.
# Mission 4 uses its swim bot (tools/review2/m4sim.mjs), Mission 7 also runs without the combat bell (RR_NOCOUNTER=1).
cd "$(dirname "$0")/../.." && export RR_GAME="$PWD"
N=${1:-8}; JOBS=${2:-8}; O=tools/review2/work/sims; mkdir -p $O; rm -f $O/l*.json
LEVELS=$(node -e "console.log(require('./src/manifest.json').filter(f=>/^level\d+\.js$/.test(f)).map(f=>+f.match(/\d+/)[0]).sort((a,b)=>a-b).join(' '))")
cmds=()
for L in $LEVELS; do
  if [ "$L" = 4 ]; then
    for s in $(seq 1 $N); do cmds+=("node tools/review2/m4sim.mjs $((s % 2)) $s > $O/l4-swim-s$s.json 2>/dev/null"); done
    for s in 1 2; do cmds+=("node tools/review2/m4sim.mjs $((s % 2)) $s sub > $O/l4-sub-s$s.json 2>/dev/null"); done
    continue
  fi
  cmds+=("node tools/harness/harness.mjs sim --level $L --seed 1 --frames 60000 --extra tools/review2/probe.js > $O/l$L-plain-s1.json 2>/dev/null")
  for s in $(seq 1 $N); do
    cmds+=("node tools/harness/harness.mjs sim --level $L --hero $((s % 2)) --seed $s --frames 60000 --extra tools/m8/jitter.js --extra tools/review2/probe.js > $O/l$L-jit-s$s.json 2>/dev/null")
    if [ "$L" = 7 ]; then cmds+=("RR_NOCOUNTER=1 node tools/harness/harness.mjs sim --level 7 --hero $((s % 2)) --seed $s --frames 60000 --extra tools/m8/jitter.js --extra tools/review2/probe.js > $O/l7-nobell-s$s.json 2>/dev/null"); fi
  done
done
echo "${#cmds[@]} runs, $JOBS at a time"
i=0; for c in "${cmds[@]}"; do bash -c "$c" & i=$((i + 1)); if [ $((i % JOBS)) = 0 ]; then wait; fi; done; wait
echo "done: $(ls $O/l*.json | wc -l) files"
