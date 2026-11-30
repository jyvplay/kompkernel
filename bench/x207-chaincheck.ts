import * as fs from 'node:fs';
import { tagstackEncode } from '../src/lib/omega/tagstack';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const text = fs.readFileSync('bench/holdout-tbl/psql-output.txt', 'utf8');
const r = tagstackEncode(text, 'o200k_base');
console.log('tokens', r.messageTokens, 'decoded===source', r.decoded === text);
