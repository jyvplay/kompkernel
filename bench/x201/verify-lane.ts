/** X201 receipt worker: encode one lane with TACHYDROMOS; assert integrity; print result row. */
import * as fs from 'node:fs';
import { createHash } from 'node:crypto';
import { tachydromosEncode } from '../../src/lib/omega/tachydromos';
const lane = process.argv[2]!;
const text = fs.readFileSync(lane, 'utf8');
const r = tachydromosEncode(text, 'o200k_base' as any);
const sha = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex');
const reference = process.argv[3];
if (r.decoded !== text) { console.error('DECODE-MISMATCH', lane); process.exit(3); }
if (!r.integrity) { console.error('INTEGRITY-FALSE', lane); process.exit(4); }
let referenceSha = '';
if (reference && fs.existsSync(reference)) {
  const rows = fs.readFileSync(reference, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
  const hit = rows.find(x => lane.endsWith(x.path.split('/').slice(-1)[0]) && x.tokens === r.messageTokens);
  referenceSha = hit ? sha(hit.message) : '';
  if (hit && sha(r.message) !== referenceSha) { console.error('WIRE-DIFFERS application=' + lane); process.exit(5); }
}
console.log(JSON.stringify({ lane, tokens: r.messageTokens, exact: r.exact, integrity: r.integrity, crc32: r.sourceCrc32.toString(16).padStart(8, '0'), bytes: text.length, sha256: sha(r.message) }));
