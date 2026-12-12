// Mission 4 for the review sweep: tools/m4polish/sim-nododge.mjs (the swim bot) with tools/review2/probe.js loaded.
//   node tools/review2/m4sim.mjs <hero 0|1> <seed> [sub]        prints the same JSON as sim-nododge, warnings included
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
let src = fs.readFileSync(path.join(here, '../m4polish/sim-nododge.mjs'), 'utf8');
const hook = "g('devStart')({level:4,hero});";
if (!src.includes(hook)) throw new Error('sim-nododge.mjs changed: hook not found');
src = src.replace(hook, "e.run(" + JSON.stringify(fs.readFileSync(path.join(here, 'probe.js'), 'utf8')) + ");" + hook)
  .replace("if(!result.completed||result.errors.length||result.warnings.length)process.exitCode=1;", '');
const tmp = path.join(here, '../m4polish/.review2-m4sim.tmp.mjs');
fs.writeFileSync(tmp, src);
try { await import('file://' + tmp.replace(/\\/g, '/')); } finally { fs.unlinkSync(tmp); }
