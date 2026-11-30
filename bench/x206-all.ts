import * as fs from 'node:fs';
import { syllogeEncode } from '../src/lib/omega/sylloge';
import { countTokens } from '../src/lib/omega/bpe';
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = syllogeEncode(text, 'o200k_base');
  console.log(`${r.applied ? 'APPLY ' : 'identity'} ${String(r.messageTokens).padStart(5)} ${String(countTokens(text,'o200k_base')).padStart(5)} ${String(Date.now()-t).padStart(6)}ms ${p}`);
}
