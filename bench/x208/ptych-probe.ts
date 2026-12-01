process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { ptychionEncode } from '../../src/lib/omega/ptychion';
for (const p of process.argv.slice(2)) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = ptychionEncode(text, 'o200k_base');
  console.log(`${p} arm=${r.arm} exact=${r.exact} tokens=${r.messageTokens} (prologos ${r.prologosTokens} austere ${r.austereTokens} ptychion ${r.ptychionTokens} frontier ${r.frontierTokens}) tried=[${r.ptychionTried.join(' ')}] ${Date.now()-t}ms`);
}
