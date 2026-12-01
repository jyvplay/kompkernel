/**
 * X209 — KRITERION receipts. Receipts environment:
 * OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
 * (the same environment the X200/X204/X208 receipts were generated in).
 * The X74 in-process memo is disabled here only for A/B purity with the receipts, not for correctness.
 * Emits one JSON line per lane to bench/x209/receipts/kriterion-all-29.jsonl (append + fsync;
 * a stopped run still leaves usable evidence on disk).
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { kriterionEncode, kriterionDecode } from '../../src/lib/omega/kriterion';
// bundle canary: the fail-closed X209 wiring must be present in this bundle
const ko = fs.readFileSync('src/lib/omega/kriterion.ts','utf8');
const py = fs.readFileSync('src/lib/omega/ptychion.ts','utf8');
if (!ko.includes('KRITERION') || !ko.includes('kriterionRestore') || !py.includes('OMEGA_KRITERION_SERIAL')) {
  console.error('CANARY FAILED: KRITERION is not the X209 build; refusing to produce receipts');
  process.exit(2);
}
const all = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); receipts.set(d.path, d.tokens);
}
const x208 = new Map<string, { ptychionTokens: number; arm: string }>();
for (const line of fs.readFileSync('bench/x208/receipts/ptychion-all-29.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x208.set(d.path, { ptychionTokens: d.ptychionTokens, arm: d.arm });
}
const partPath = 'bench/x209/receipts/kriterion-all-29.jsonl';
fs.writeFileSync(partPath, '');
const partFd = fs.openSync(partPath, 'a');
let corpusFrontier = 0, corpusKriterion = 0, corpusPT = 0, wins = 0, ties = 0, losses = 0, failures = 0;
let fArmWins = 0, fArmDelta = 0;
const laneStart = Date.now();
all.forEach((p, idx) => {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = kriterionEncode(text, 'o200k_base');
  // fail-closed dispatch may refuse only the canonical parent passthrough lanes (arm=frontier)
  let roundtrip: boolean | 'refuses' = 'refuses';
  try { roundtrip = kriterionDecode(r.message) === text; } catch { roundtrip = r.arm === 'frontier' ? 'refuses' : false; }
  const fr = receipts.get(p)!;
  const x2 = x208.get(p)!;
  const exact = r.decoded === text;
  const deltaVsX208 = x2.ptychionTokens - r.messageTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.karms.length) { fArmWins++; fArmDelta += deltaVsX208; }
  if (!exact || roundtrip === false) failures++;
  if (r.messageTokens > x2.ptychionTokens) { failures++; console.error(`REGRESSION: ${p} kriterion=${r.messageTokens} > x208=${x2.ptychionTokens}`); }
  corpusFrontier += fr; corpusKriterion += r.messageTokens; corpusPT += x2.ptychionTokens;
  const rec = { path: p, kriterionTokens: r.messageTokens, arm: r.arm, karms: r.karms, baseTokens: r.baseTokens, x208Tokens: x2.ptychionTokens, deltaVsX208, frontierTokens: fr, exact, roundtrip, ms: Date.now()-t, note: r.note };
  fs.writeSync(partFd, JSON.stringify(rec) + '\n');
  fs.fsyncSync(partFd);
  console.log(`[${((Date.now()-laneStart)/1000).toFixed(0)}s] lane ${idx+1}/${all.length} ${r.arm.toUpperCase().padEnd(8)} kriterion=${String(r.messageTokens).padStart(5)} x208=${String(x2.ptychionTokens).padStart(5)} frontier=${String(fr).padStart(5)} karms=[${r.karms.join('+')}] exact=${exact} roundtrip=${roundtrip} ${p}`);
});
fs.closeSync(partFd);
console.log(`SUMMARY lanes=${all.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} x208=${corpusPT} kriterion=${corpusKriterion} deltaVsX208=${corpusPT - corpusKriterion} lanesWithFArms=${fArmWins} fArmDelta=${fArmDelta} failures=${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
