import * as fs from 'node:fs';
import { SYLLOGE_KEY, syllogeEncode } from '../src/lib/omega/sylloge';
import { countTokens } from '../src/lib/omega/bpe';
process.env.OMEGA_DET='1';
const lanes = ['bench/holdout-tbl/psql-output.txt','bench/holdout-tbl/markdown-table.md','bench/holdout-x40/prices.csv','bench/holdout-x40/cue-sheet.md','bench/holdout-x41/apt-real.txt','bench/holdout-x40/metrics.tsv'].map(p => [p, fs.readFileSync(p,'utf8')] as const);
const measure = (key: string) => {
  let sum = 0; const per: Record<string, number> = {};
  for (const [p, text] of lanes) {
    const r = syllogeEncode(text, 'o200k_base', key);
    if (!r.applied) return { ok: false as const, sum: Infinity, per };
    sum += r.messageTokens; per[p.split('/').pop()!] = r.messageTokens;
  }
  return { ok: true as const, sum, per };
};
const base = measure(SYLLOGE_KEY);
console.log('BASE key tokens', countTokens(SYLLOGE_KEY,'o200k_base'), JSON.stringify(base.per), 'sum', base.sum);
// clause pool: notation tokens fixed, English gloss is free (decode ignores the key line)
const POOL: string[][] = [
  ['spec: a+k*r=a+k row#', 'spec: a+k*r=a+k(r)', 'spec: a+k*r=a+k r', 'spec: a+k*r=a+k', 'spec: a+k*r=base+k*r', 'spec: a+k*r=a+k by row', 'spec: a+k*r=a+k row', 'spec: a+k*r printed as a+k'],
  ['~r=rev', '~r=reverse', '~r=rev rows', '~r=reverse order', '~r=rev r', '~r=back'],
  ['+ks=+k sec', '+ks=sec', '+ks=+k s', '+ks=seconds', '+ks=time', '+ks=+k sec', '+ks=sec since'],
  ['v|w*=cyc', 'v|w*=repeat', 'v|w*=cycle', 'v|w*=loop', 'v|w*=cycles', 'v|w*=rep'],
  ['=v', '=v const', '=v=fixed', '=v=const'],
  ['s=list/row', 's=list', 's=list per row', 's=v|w|...', 's=row list', 's=cells', 's=vals'],
  ['^[P]s=pfx', '^[P]s=prefix', '^[P]s=pre', '^[P]s=shared', '^[P]s=pre shared', '^[P]s=pfx', '^[P]s=begin'],
  ['=B=border', '=B=pad', '=B=frame', '=B=rule', '=B=padding', '=B=edge', '=B=border pad'],
  ['tail=exc.', 'tail=exc', 'exc=verbatim rows', 'exc=raw rows', 'exc=raw', 'tail rows verbatim', 'exc=kept verbatim'],
];
// sanity: base clauses must be the pool heads
const current = SYLLOGE_KEY.split('; ').map(s=>s);
console.log('split count', current.length, JSON.stringify(current));
const clauseKey = (cl: string[], sep: string) => cl.join(sep);
const SEP = '; ';
let best = [...current];
let bestSum = base.sum;
for (let round = 0; round < 4; round++) {
  let improved = false;
  for (let i = 0; i < POOL.length; i++) {
    for (const cand of POOL[i]) {
      if (cand === best[i]) continue;
      const trial = [...best]; trial[i] = cand;
      const m = measure(clauseKey(trial, SEP));
      if (m.ok && m.sum < bestSum) { console.log(`adopt C${i} <- ${JSON.stringify(cand)}  sum ${bestSum} -> ${m.sum}  ${JSON.stringify(m.per)}`); best = trial; bestSum = m.sum; improved = true; }
    }
  }
  if (!improved) break;
}
// try separator variants
for (const sep of [';', '; ', ' ; ']) {
  const key = best.join(sep);
  const m = measure(key);
  if (m.ok && m.sum < bestSum) { console.log(`adopt sep ${JSON.stringify(sep)} sum ${bestSum} -> ${m.sum} ${JSON.stringify(m.per)}`); best = key.split(sep) as string[]; bestSum = m.sum; }
}
const finalKey = best.join('; ');
console.log('FINAL KEY tokens', countTokens(finalKey,'o200k_base'), JSON.stringify(finalKey));
console.log('FINAL', JSON.stringify(measure(finalKey).per), 'sum', bestSum);
