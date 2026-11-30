import * as fs from 'node:fs';
import { tagstackEncode } from '../src/lib/omega/tagstack';
// Exact-cache A/B: identical bytes must come out both ways; only timing may differ.
const lanes = ['bench/holdout-tbl/psql-output.txt', 'bench/holdout-work/kb-article.txt', 'bench/holdout-x42b/vmstat.txt'];
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t0 = Date.now();
  const a = tagstackEncode(text, 'o200k_base');
  const t1 = Date.now();
  const b = tagstackEncode(text, 'o200k_base');
  const t2 = Date.now();
  console.log(`${t2 - t1}ms (2nd, memo ${process.env.OMEGA_NO_MEMO === '1' ? 'OFF' : 'ON '}) vs ${t1 - t0}ms (1st) identical=${a.message === b.message && a.decoded === b.decoded} ${p}`);
}
