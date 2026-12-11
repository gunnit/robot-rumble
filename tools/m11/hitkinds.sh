#!/bin/bash
# what hits the harness bot in Mission 11, summed over seeds $1..$2: the nearest robot (type:state) or the projectile
# near the hero at each hit, with the area. Uses hitlog.js.
cd "$(dirname "$0")/../.." && export RR_GAME=$PWD
one() { node tools/harness/harness.mjs sim --level 11 --seed $1 --extra tools/m11/hitlog.js 2>&1 | grep "LOG HIT"; }
for s in $(seq $1 $2); do one $s & if [ $(((s - $1 + 1) % 4)) = 0 ]; then wait; fi; done | python3 -c "
import sys, re, collections
c = collections.Counter()
for l in sys.stdin:
    sec = re.search(r'sec=(\d)', l).group(1)
    eb = re.search(r'\| eb (\S+)', l)
    near = l.split('|')[1].split()
    who = ('eb:' + eb.group(1).split(',')[0]) if eb else (near[0].split('@')[0] if near else '?')
    c[(sec, who)] += 1
for (s, w), n in sorted(c.items()): print(s, w, n)
"
