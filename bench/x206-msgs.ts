import * as fs from 'node:fs';
import { syllogeEncode } from '../src/lib/omega/sylloge';
const lanes = ['bench/holdout-x40/metrics.tsv','bench/holdout-x41/apt-real.txt','bench/holdout-x40/cue-sheet.md','bench/holdout-x40/prices.csv','bench/holdout-tbl/psql-output.txt','bench/holdout-tbl/markdown-table.md'];
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const r = syllogeEncode(text, 'o200k_base');
  const name = p.split('/').pop()!;
  if (!r.applied) { console.log('NOT APPLIED', p); process.exitCode = 1; continue; }
  fs.writeFileSync('/tmp/sylloge-msgs/' + name + '.msg', r.message);
  console.log('wrote', name, r.messageTokens, 'tokens');
}
