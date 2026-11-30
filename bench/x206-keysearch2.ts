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
const POOL: string[][] = [
  ['spec: a+k*r=a+k row#', 'spec: a+k*r=a+k(r) r=row', 'spec: a+k*r=a+k r is row', 'spec: a+k*r=a+k, r=row', 'spec: a+k*r=a+k row idx'],
  ['~r=rev', '~r=reverse', '~r=rev rows', '~r=rows in reverse', '~r=rev r'],
  ['+ks=+k sec', '+ks=sec', '+ks=+k s', '+ks=seconds', '+ks=+k seconds'],
  ['v|w*=cyc', 'v|w*=cycle', 'v|w*=repeat', 'v|w*=cycles', 'v|w*=loop'],
  ['=v', '=v const', '=v=fixed'],
  ['s=list/row', 's=list', 's=list per row', 's=one per row', 's=row cells'],
  ['^[P]s=pfx', '^[P]s=prefix', '^[P]s=pre', '^[P]s=shared prefix', '^[P]s=pfx'],
  ['=B=border', '=B=pad', '=B=frame', '=B=padding', '=B=edge', '=B=border'],
  ['tail=exc.', 'tail=exc', 'exc=verbatim rows', 'exc=raw rows', 'exc=raw'],
];
const current = SYLLOGE_KEY.split('; ');
for (const sep of ['; ']) {
  let best = [...current]; let bestSum = measure(best.join('; ')).sum;
  for (let round = 0; round < 3; round++) {
    let improved = false;
    for (let i = 0; i < POOL.length; i++) {
      for (const cand of POOL[i]) {
        if (cand === best[i]) continue;
        const trial = [...best]; trial[i] = cand;
        const m = measure(trial.join('; '));
        if (m.ok && m.sum < bestSum) { console.log(`adopt C${i} <- ${JSON.stringify(cand)} sum ${bestSum} -> ${m.sum}`); best = trial; bestSum = m.sum; improved = true; }
      }
    }
    if (!improved) break;
  }
  const key = best.join('; ');
  console.log('KEY(', countTokens(key,'o200k_base'), 'tok)', JSON.stringify(key));
  console.log('PER', JSON.stringify(measure(key).per), 'sum', bestSum);
}
