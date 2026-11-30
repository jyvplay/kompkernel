import * as fs from 'node:fs';
import { tagstackEncode } from '../src/lib/omega/tagstack';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const lanes = process.argv.slice(2);
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const a = tagstackEncode(text, 'o200k_base');
  console.log(`CHAIN ${p}: tokens=${a.messageTokens} exact=${a.decoded === text} arm=${a.arm} parent=${a.parentCodec}`);
}
