#!/bin/bash
# runs the harness bot through Mission 11 on seeds $1..$2, four at a time; prints seed, won, seconds, hits, hits by area,
# deaths, continues, errors
cd "$(dirname "$0")/../.." && export RR_GAME=$PWD
one() { node tools/harness/harness.mjs sim --level 11 --seed $1 2>&1 | python3 -c "import json,sys; d=json.load(sys.stdin); print($1, d['completed'], d['seconds'], sum(d['hitsBySection']), d['hitsBySection'], d['deaths'], d['continues'], len(d['errors']))"; }
for s in $(seq $1 $2); do one $s & if [ $(((s - $1 + 1) % 4)) = 0 ]; then wait; fi; done; wait
