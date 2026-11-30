import * as fs from 'node:fs';
import { austereEncode } from '../src/lib/omega/austere';
import { brachysEncode, brachysDecodeMessage } from '../src/lib/omega/brachys';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const lanes = process.argv.slice(2);
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t0 = Date.now();
  const a = austereEncode(text, 'o200k_base');
  const msA = Date.now() - t0;
  console.log(`AUSTERE ${p}: applied=${a.applied} msg=${a.messageTokens} frontier=${a.frontierTokens} exact=${a.decoded === text} band=${a.band ?? '-'} ${msA}ms`);
  const t1 = Date.now();
  const b = brachysEncode(text, 'o200k_base');
  const dec = (() => { try { return brachysDecodeMessage(b.message); } catch { return '<throw>'; } })();
  console.log(`BRACHYS ${p}: notes=${b.notes} msg=${(b as any).messageTokens ?? '?'} exact=${dec === text} ${Date.now() - t1}ms`);
}
