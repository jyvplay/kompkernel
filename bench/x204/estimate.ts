/** Estimate corpus savings from anchored frame aliases using the X200 receipt messages directly. */
import * as fs from 'node:fs';
import { countTokens, type EncodingName } from '../../src/lib/omega/bpe';
import { aliasFrame } from '../../src/lib/omega/prologos';
const enc:EncodingName='o200k_base';
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').split('\n').filter(Boolean);
const receipts = new Map(fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n').filter(Boolean).map(l => { const r=JSON.parse(l); return [r['path'] as string, r as any]; }));
let totBase=0, totNew=0;
for (const p of lanes) {
  const r = receipts.get(p); if (!r) { console.log('MISSING', p); continue; }
  const base:number = r.tokens;
  const { wire, arms } = aliasFrame(r.message);
  const t = countTokens(wire, enc);
  totBase += base; totNew += t;
  const mark = arms.length ? `-${base - t}` : '0';
  console.log(`${p.split('/').pop()!.padEnd(26)} base=${base} aliased=${t} save=${mark} [${arms.join('+')}]`);
}
console.log(`baseTotal=${totBase} aliasTotal=${totNew} saved=${totBase-totNew}`);
