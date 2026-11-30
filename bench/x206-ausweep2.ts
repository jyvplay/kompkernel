import * as fs from 'node:fs';
import { austereEncode } from '../src/lib/omega/austere';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const lanes = [
 'bench/holdout-x40/metrics.tsv','bench/holdout-tbl/kubectl-get-pods.txt','bench/holdout-tbl/df-h.txt','bench/holdout-x42/df-h.txt','bench/holdout-x41/df-real.txt','bench/holdout-x42/dpkg-l.txt','bench/holdout-x42/ps-ef.txt','bench/holdout-x41/ps-real.txt','bench/holdout-x42b/vmstat.txt','bench/holdout-x41/du-real.txt','bench/holdout-x42/findmnt.txt','bench/holdout-x42/lsblk.txt','bench/holdout-x42b/free-m.txt','bench/holdout-x42b/uptime-w.txt','bench/holdout-x40/cue-sheet.md','bench/holdout-x40/prices.csv','bench/holdout-tbl/markdown-table.md','bench/holdout-tbl/psql-output.txt'
];
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  try {
    const a = austereEncode(text, 'o200k_base');
    console.log(`${a.applied ? 'FIRE' : 'no-op'} austere=${a.messageTokens} frontier=${a.frontierTokens} brachys=${a.brachysTokens} exact=${a.decoded === text} ${Date.now()-t}ms ${p}`);
  } catch (e:any) {
    console.log(`ERROR ${p} ${e?.message}`);
  }
}
console.log('AUSWEEP2-DONE');
