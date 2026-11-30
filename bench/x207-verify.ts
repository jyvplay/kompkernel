process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { elachistosEncode, elachistosDecode } from '../src/lib/omega/elachistos';
// bundle canary: the fail-closed dispatch fix (v2) must be present in this bundle
const elachSrc = fs.readFileSync('src/lib/omega/elachistos.ts','utf8');
if (!elachSrc.includes('neither arm could read this wire') || !elachSrc.includes('d !== message')) {
  console.error('CANARY FAILED: elachistos.ts is not the fail-closed-dispatch build; refusing to produce receipts');
  process.exit(2);
}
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
  const r = elachistosEncode(text, 'o200k_base');
  const fr = receipts.get(p)!;
  const x2 = x204.get(p);
  if (x2 && x2.tokens !== r.prologosTokens) {
    console.log(`PROLOGOS-MISMATCH ${p}: x204=${x2.tokens} fresh=${r.prologosTokens}`);
  }
  corpusFrontier += fr; corpusElachistos += r.messageTokens; corpusPrologos += r.prologosTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.messageTokens < r.prologosTokens) vsPrologosWins++;
  vsPrologosDelta += r.prologosTokens - r.messageTokens;
  const rec = { path: p, elachistosTokens: r.messageTokens, arm: r.arm, prologosTokens: r.prologosTokens, austereTokens: r.austereTokens, frontierTokens: fr, exact: r.decoded === text, ms: Date.now()-t, note: r.note };
  out.push(JSON.stringify(rec));
  console.log(`${r.arm.toUpperCase().padEnd(8)} elachistos=${String(r.messageTokens).padStart(5)} prologos=${String(r.prologosTokens).padStart(5)} austere=${String(r.austereTokens).padStart(5)} frontier=${String(fr).padStart(5)} exact=${r.decoded === text} ${p}`);
}
fs.writeFileSync('bench/x207/receipts/elachistos-all-29.jsonl', out.join('\n') + '\n');
console.log(`SUMMARY lanes=${lanes.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} prologos=${corpusPrologos} elachistos=${corpusElachistos} delta=${corpusFrontier - corpusElachistos} vsPrologosWins=${vsPrologosWins} vsPrologosDelta=${vsPrologosDelta}`);
