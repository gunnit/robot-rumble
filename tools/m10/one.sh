#!/bin/bash
# Run the sections of m10-test.mjs whose title holds a word, without the rest (the whole file takes two minutes):
#   tools/m10/one.sh Bobble        tools/m10/one.sh King        RR_HTML=$PWD/index.html tools/m10/one.sh sled
# It writes the cut-down test to tools/m10/scratch/one.mjs (not tracked) and runs it.
cd "$(dirname "$0")/../.." && export RR_GAME=$PWD && mkdir -p tools/m10/scratch
python3 - "$1" <<'PY'
import sys
src = open('tools/m10/m10-test.mjs', encoding='utf-8').read().split('\n')
bars = [i for i, l in enumerate(src) if l.startswith('// =====')]
secs = [i for i in bars if i + 1 < len(src) and src[i + 1].startswith('section(')]
tail = bars[-1]
out = src[:secs[0]]
for i in secs:
    if sys.argv[1].lower() in src[i + 1].lower():
        out += src[i:min(k for k in secs + [tail] if k > i)]
out += src[tail:]
text = '\n'.join(out).replace("'../mission4/runtime.mjs'", "'../../mission4/runtime.mjs'")
open('tools/m10/scratch/one.mjs', 'w', encoding='utf-8').write(text)
PY
node tools/m10/scratch/one.mjs
