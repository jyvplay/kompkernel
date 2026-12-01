process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { prologosEncode } from '../../src/lib/omega/prologos';
// X208 frontier re-verify: re-encode every lane's PROLOGOS arm fresh (which prices
// the canonical TAGSTACK frontier inside it, p.baseTokens) and compare against the
// committed receipts. Confirms the frontier is exactly the X197 configuration.
// Receipts environment: OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
// (the same environment the X200/X204 receipts were generated in). The X74 memo is an exact
// cache; it is disabled here only for A/B purity with the receipts, not for correctness.
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); receipts.set(d.path, d.tokens);
}
const x204 = new Map<string, { tokens: number; arms: string[] }>();
for (const line of fs.readFileSync('bench/x204/verify.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x204.set(d.path, { tokens: d.tokens, arms: d.arms });
}
const out: string[] = [];
let corpusFrontier = 0, corpusElachistos = 0, corpusPrologos = 0, wins = 0, ties = 0, losses = 0;
let vsPrologosWins = 0, vsPrologosDelta = 0;
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = prologosEncode(text, 'o200k_base');
  const fr = receipts.get(p)!;
  const x2 = x204.get(p);
  const freshFrontier = (r as any).baseTokens as number;
  if (x2 && x2.tokens !== r.messageTokens) {
    console.log(`PROLOGOS-MISMATCH ${p}: x204=${x2.tokens} fresh=${r.messageTokens}`);
  }
  if (freshFrontier !== fr) console.log(`FRONTIER-MISMATCH ${p}: x200=${fr} fresh=${freshFrontier}`);
  corpusFrontier += fr; corpusElachistos += freshFrontier; corpusPrologos += r.messageTokens;
  if (freshFrontier < fr) wins++; else if (freshFrontier === fr) ties++; else losses++;
  if (r.messageTokens < r.messageTokens) vsPrologosWins++;
  vsPrologosDelta += 0;
  const rec = { path: p, freshFrontierTokens: freshFrontier, prologosTokens: r.messageTokens, x204Tokens: x2?.tokens ?? null, x200Tokens: fr, frontierMatch: freshFrontier === fr, prologosMatch: x2 ? x2.tokens === r.messageTokens : null, exact: r.decoded === text, ms: Date.now()-t };
  out.push(JSON.stringify(rec));
  console.log(`freshFrontier=${freshFrontier} x200=${fr} prologos=${r.messageTokens} x204=${x2?.tokens} exact=${r.decoded === text} ${p}`);
}
fs.writeFileSync('bench/x208/receipts/frontier-check.jsonl', out.join('\n') + '\n');
console.log(`SUMMARY lanes=${lanes.length} frontierMatchWins=${wins} ties=${ties} losses=${losses} corpus x200=${corpusFrontier} freshFrontier=${corpusElachistos} freshPrologos=${corpusPrologos}`);
