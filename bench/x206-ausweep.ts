import * as fs from 'node:fs';
import { austereEncode } from '../src/lib/omega/austere';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').split('\n').filter(Boolean);
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  try {
    const a = austereEncode(text, 'o200k_base');
    console.log(`${a.applied ? 'FIRE' : 'no-op'} austere=${a.messageTokens} frontier=${a.frontierTokens} exact=${a.decoded === text} ${Date.now()-t}ms ${p}`);
  } catch (e:any) {
    console.log(`ERROR ${p} ${e?.message}`);
  }
}
