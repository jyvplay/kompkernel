process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { austereEncode } from '../src/lib/omega/austere';
import { prologosDecode } from '../src/lib/omega/prologos';
for (const p of ['bench/holdout-tbl/kubectl-get-pods.txt','bench/holdout-x40/prices.csv','bench/holdout-tbl/psql-output.txt','bench/holdout-tbl/markdown-table.md']) {
  const text = fs.readFileSync(p,'utf8');
  const a = austereEncode(text,'o200k_base');
  const pd = prologosDecode(a.message);
  console.log('===', p, 'austereWireTokens?', a.messageTokens);
  console.log('prologosDecode(austere wire) === wire?', pd === a.message, '=== source?', pd === text);
  console.log('first 80 of prologosDecode out:', JSON.stringify(pd.slice(0,80)));
}
