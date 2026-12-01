/**
 * X210 — SYSTOLE receipts. Receipts environment:
 * OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
 * (the same environment the X200/X204/X208/X209 receipts were generated in).
 * Emits one JSON line per lane to bench/x210/receipts/systole-all-29.jsonl (append + fsync;
 * a stopped run still leaves usable evidence on disk).
 *
 * Honest differences from the X209 harness, copied with intent:
 *   - `roundtrip` is attempted through SYSTOLE's own dispatch (sistoleDecode), which
 *     additionally engages the X73 stichomythia reader for the `spec:`-headed lane
 *     (cue-sheet.md therefore round-trips TRUE; the X209 harness recorded
 *     'refuses' there). A dispatch refusal is accepted iff the inherited parent
 *     arm is 'frontier' (X209 semantics verbatim); every other refusal is a failure.
 *   - `exact` is r.decoded === text (as in X209); the delta guard compares against
 *     the X209 base message tokens (r.baseTokens) so a lane worse than its own
 *     parent is a failure, not a "win vs yesterday".
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { sistoleEncode, sistoleDecode } from '../../src/lib/omega/systole';
// bundle canary: the fail-closed X210 wiring must be present in this bundle
const ko = fs.readFileSync('src/lib/omega/systole.ts','utf8');
const kr = fs.readFileSync('src/lib/omega/kriterion.ts','utf8');
if (!ko.includes('SYSTOLE') || !ko.includes('sistoleRestore') || !ko.includes('stichomythiaDecode')) {
  console.error('CANARY FAILED: SYSTOLE is not the X210 build; refusing to produce receipts');
  process.exit(2);
}
if (!kr.includes('kriterionRestore')) {
  console.error('CANARY FAILED: X209 parent dispatch missing; refusing to produce receipts');
  process.exit(2);
}
const all = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); receipts.set(d.path, d.tokens);
}
const x209 = new Map<string, { tokens: number; arm: string }>();
for (const line of fs.readFileSync('bench/x209/receipts/kriterion-all-29.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x209.set(d.path, { tokens: d.kriterionTokens, arm: d.arm });
}
const partPath = 'bench/x210/receipts/systole-all-29.jsonl';
fs.mkdirSync('bench/x210/receipts', { recursive: true });
fs.writeFileSync(partPath, '');
const partFd = fs.openSync(partPath, 'a');
let corpusFrontier = 0, corpusSystole = 0, corpusX209 = 0, wins = 0, ties = 0, losses = 0, failures = 0;
let sArmWins = 0, sArmDelta = 0;
const laneStart = Date.now();
all.forEach((p, idx) => {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = sistoleEncode(text, 'o200k_base');
  // fail-closed dispatch may refuse only the identity frontier passthrough lanes
  let roundtrip: boolean | 'refuses' = 'refuses';
  try { roundtrip = sistoleDecode(r.message) === text; } catch { roundtrip = r.arm === 'frontier' ? 'refuses' : false; }
  const fr = receipts.get(p)!;
  const x2 = x209.get(p)!;
  const exact = r.decoded === text;
  const deltaVsX209 = x2.tokens - r.messageTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.sarms.length) { sArmWins++; sArmDelta += deltaVsX209; }
  if (!exact || roundtrip === false) failures++;
  if (r.messageTokens > r.baseTokens) { failures++; console.error(`REGRESSION: ${p} systole=${r.messageTokens} > x209base=${r.baseTokens}`); }
  corpusFrontier += fr; corpusSystole += r.messageTokens; corpusX209 += x2.tokens;
  const rec = { path: p, systoleTokens: r.messageTokens, arm: r.arm, sarms: r.sarms, baseTokens: r.baseTokens, x209Tokens: x2.tokens, deltaVsX209, frontierTokens: fr, exact, roundtrip, ms: Date.now()-t, note: r.note };
  fs.writeSync(partFd, JSON.stringify(rec) + '\n');
  fs.fsyncSync(partFd);
  console.log(`[${((Date.now()-laneStart)/1000).toFixed(0)}s] lane ${idx+1}/${all.length} ${r.arm.toUpperCase().padEnd(8)} systole=${String(r.messageTokens).padStart(5)} x209=${String(x2.tokens).padStart(5)} frontier=${String(fr).padStart(5)} sarms=[${r.sarms.join('+')}] exact=${exact} roundtrip=${roundtrip} ${p}`);
});
fs.closeSync(partFd);
console.log(`SUMMARY lanes=${all.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} x209=${corpusX209} systole=${corpusSystole} deltaVsX209=${corpusX209 - corpusSystole} lanesWithSArms=${sArmWins} sArmDelta=${sArmDelta} failures=${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
