import * as fs from 'node:fs';
import { syllogeEncode } from '../src/lib/omega/sylloge';
import { countTokens } from '../src/lib/omega/bpe';
const lanes = process.argv.slice(2);
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const r = syllogeEncode(text, 'o200k_base');
  console.log('===', p, 'identity=', countTokens(text, 'o200k_base'), 'sylloge=', r.messageTokens, 'applied=', r.applied, 'exact=', r.decoded === text, '|', r.notes);
  if (r.applied) console.log(r.message);
}
