/**
 * X211 — DIARTHROSIS receipts. Receipts environment:
 * OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
 * (identical to X200/X204/X208/X209/X210).
 * Emits one JSON line per lane to bench/x211/receipts/diarthrosis-all-29.jsonl.
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { diarthrosisEncode, diarthrosisDecode } from '../../src/lib/omega/diarthrosis';
import { diarthrosisReadFromSpec } from './reader7';

const ko = fs.readFileSync('src/lib/omega/diarthrosis.ts', 'utf8');
const sy = fs.readFileSync('src/lib/omega/systole.ts', 'utf8');
if (!ko.includes('DIARTHROSIS') || !ko.includes('diarthrosisDecode')) {
  console.error('CANARY FAILED: DIARTHROSIS missing');
  process.exit(2);
}
if (!sy.includes('sistoleRestore') || !sy.includes('stichomythiaDecode')) {
  console.error('CANARY FAILED: X210 parent dispatch missing');
  process.exit(2);
}

const all = fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n');
const frontier = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); frontier.set(d.path, d.tokens);
}
const x210 = new Map<string, { tokens: number; arm: string }>();
for (const line of fs.readFileSync('bench/x210/receipts/systole-all-29.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x210.set(d.path, { tokens: d.systoleTokens, arm: d.arm });
}

const partPath = 'bench/x211/receipts/diarthrosis-all-29.jsonl';
fs.mkdirSync('bench/x211/receipts', { recursive: true });
fs.writeFileSync(partPath, '');
const partFd = fs.openSync(partPath, 'a');

let corpusFrontier = 0, corpusX210 = 0, corpusX211 = 0;
let wins = 0, ties = 0, losses = 0, failures = 0;
let dArmWins = 0, dArmDelta = 0;
const laneStart = Date.now();

all.forEach((p, idx) => {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = diarthrosisEncode(text, 'o200k_base');
  let roundtrip: boolean | 'refuses' = 'refuses';
  try { roundtrip = diarthrosisDecode(r.message) === text; } catch { roundtrip = r.arm === 'frontier' ? 'refuses' : false; }
  let reader7: boolean | 'refuses' = 'refuses';
  try { reader7 = diarthrosisReadFromSpec(r.message).decoded === text; } catch { reader7 = r.arm === 'frontier' ? 'refuses' : false; }

  const fr = frontier.get(p)!;
  const x10 = x210.get(p)!;
  const exact = r.decoded === text;
  const deltaVsX210 = x10.tokens - r.messageTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.darms.length) { dArmWins++; dArmDelta += deltaVsX210; }
  if (!exact || roundtrip === false || reader7 === false) failures++;
  if (r.messageTokens > r.baseTokens) {
    failures++;
    console.error(`REGRESSION: ${p} x211=${r.messageTokens} > x210base=${r.baseTokens}`);
  }
  corpusFrontier += fr;
  corpusX210 += x10.tokens;
  corpusX211 += r.messageTokens;

  const rec = {
    path: p,
    diarthrosisTokens: r.messageTokens,
    arm: r.arm,
    darms: r.darms,
    sarms: r.sarms,
    baseTokens: r.baseTokens,
    x210Tokens: x10.tokens,
    deltaVsX210,
    frontierTokens: fr,
    exact,
    roundtrip,
    reader7,
    ms: Date.now() - t,
    note: r.note,
  };
  fs.writeSync(partFd, JSON.stringify(rec) + '\n');
  fs.fsyncSync(partFd);
  console.log(`[${((Date.now() - laneStart) / 1000).toFixed(0)}s] lane ${idx + 1}/${all.length} ${r.arm.padEnd(20)} x211=${String(r.messageTokens).padStart(5)} x210=${String(x10.tokens).padStart(5)} d=${String(deltaVsX210).padStart(4)} exact=${exact} rt=${roundtrip} r7=${reader7} ${p}`);
});
fs.closeSync(partFd);
console.log(`SUMMARY lanes=${all.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} x210=${corpusX210} x211=${corpusX211} deltaVsX210=${corpusX210 - corpusX211} lanesWithDArms=${dArmWins} dArmDelta=${dArmDelta} failures=${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
