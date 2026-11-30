/** X206 single-lane frontier worker — same flags/logic as bench/x202, pool env identical. */
import * as fs from 'node:fs';
import { tagstackEncode } from '../../src/lib/omega/tagstack';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const enc:any='o200k_base';
const lanes=fs.readFileSync(process.argv[2]!,'utf8').split('\n').filter(Boolean);
const f=fs.openSync(process.argv[3]!,'w');
for(const p of lanes){
 const text=fs.readFileSync(p,'utf8'); const t=Date.now(); const a=tagstackEncode(text,enc); const elapsed=Date.now()-t;
 if(a.decoded!==text){console.log('BAD',p);process.exit(3);}
 fs.writeSync(f,JSON.stringify({path:p,tokens:a.messageTokens,message:a.message,decoded:a.decoded,ms:elapsed,notes:a.notes})+'\n');
 console.log(p,a.messageTokens,elapsed,a.decoded===text);
}
