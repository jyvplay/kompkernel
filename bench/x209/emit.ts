/** X209 receipts emitter: encode one lane and write the wire bytes to a file (for reader5 tests). */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { kriterionEncode } from '../../src/lib/omega/kriterion';
const lane = process.argv[2];
const out = process.argv[3];
const r = kriterionEncode(fs.readFileSync(lane, 'utf8'));
fs.writeFileSync(out, r.message);
console.log(`${out}: ${r.messageTokens} tok arm=${r.arm} karms=[${r.karms.join('+')}]`);
