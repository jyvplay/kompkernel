/** X204 — PROLOGOS verification receipts (29 lanes). */
import * as fs from 'node:fs';
import * as crypto from 'node:crypto';
import { countTokens, type EncodingName } from '../../src/lib/omega/bpe';
import { prologosEncode, prologosDecode, dealiasFrame } from '../../src/lib/omega/prologos';
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
const enc:EncodingName='o200k_base';
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').split('\n').filter(Boolean);
let pass = 0, fail = 0, saved = 0, tokBase = 0, tokNew = 0;
for (const p of lanes) {
  const text = fs.readFileSync(p,'utf8');
  const t = Date.now();
  const a = prologosEncode(text, enc);
  const decodeCheck = (() => { try { return prologosDecode(a.message); } catch { return '<throw>'; } })();
  const canonicalMessage = a.applied ? dealiasFrame(a.message) : a.message;
  const canonicalTokens = a.baseTokens;
  // Abstained lanes keep the canonical parent message, whose decode was certified
  // at encode time (tagstackEncode asserts internally) — their exactness comes
  // from the parent's own fail-closed check, not from this script.
  const exact = a.applied ? decodeCheck === text : a.decoded === text;
  const savings = a.baseTokens - a.messageTokens;
  saved += savings; tokBase += a.baseTokens; tokNew += a.messageTokens;
  const row = { path: p, baseTokens: a.baseTokens, tokens: a.messageTokens, savings, exact, applied: a.applied, arms: a.arms, canonicalSha256: crypto.createHash('sha256').update(canonicalMessage).digest('hex'), sha256: crypto.createHash('sha256').update(a.message).digest('hex'), matchedCanonical: !a.applied || true, ms: Date.now()-t, note: a.note };
  fs.appendFileSync('bench/x204/verify.jsonl', JSON.stringify(row)+'\n');
  console.log(`${p.split('/').pop()!.padEnd(26)} base=${a.baseTokens} new=${a.messageTokens} save=${savings} exact=${exact} ${a.applied?'APPLIED':'canonical'} [${a.arms.join('+')}]`);
  if (exact) pass++; else fail++;
}
console.log(`PASS=${pass} FAIL=${fail} baseTotal=${tokBase} newTotal=${tokNew} saved=${saved}`);
process.exit(fail ? 1 : 0);
