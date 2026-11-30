process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { elachistosEncode } from '../src/lib/omega/elachistos';
const text = fs.readFileSync('bench/holdout-tbl/kubectl-get-pods.txt', 'utf8');
const r = elachistosEncode(text, 'o200k_base');
console.log('arm', r.arm, 'tokens', r.messageTokens, 'prologos', r.prologosTokens, 'austere', r.austereTokens, 'exact', r.exact);
console.log('note', r.note);
