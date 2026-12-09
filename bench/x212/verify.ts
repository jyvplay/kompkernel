/**
 * X212 — SYSTASIS receipts. Receipts environment:
 * OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
 * (identical to X200/X204/X208/X209/X210/X211).
 * Emits one JSON line per lane to bench/x212/receipts/systasis-all-29.jsonl.
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { systasisEncode, systasisDecode } from '../../src/lib/omega/systasis';
import { diarthrosisDecode } from '../../src/lib/omega/diarthrosis';
import { systasisReadFromSpec } from './reader8';

const sy = fs.readFileSync('src/lib/omega/systasis.ts', 'utf8');
const di = fs.readFileSync('src/lib/omega/diarthrosis.ts', 'utf8');
if (!sy.includes('SYSTASIS') || !sy.includes('systasisDecode')) {
  console.error('CANARY FAILED: SYSTASIS missing');
  process.exit(2);
}
if (!di.includes('diarthrosisDecode') || !di.includes('DIARTHROSIS')) {
  console.error('CANARY FAILED: X211 parent dispatch missing');
  process.exit(2);
}
void diarthrosisDecode;

const all = fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n');
const frontier = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); frontier.set(d.path, d.tokens);
}
const x210 = new Map<string, number>();
for (const line of fs.readFileSync('bench/x210/receipts/systole-all-29.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x210.set(d.path, d.systoleTokens);
}
const x211 = new Map<string, { tokens: number; arm: string }>();
for (const line of fs.readFileSync('bench/x211/receipts/diarthrosis-all-29.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x211.set(d.path, { tokens: d.diarthrosisTokens, arm: d.arm });
}

const partPath = 'bench/x212/receipts/systasis-all-29.jsonl';
fs.mkdirSync('bench/x212/receipts', { recursive: true });
fs.writeFileSync(partPath, '');
const partFd = fs.openSync(partPath, 'a');

let corpusFrontier = 0, corpusX210 = 0, corpusX211 = 0, corpusX212 = 0;
let wins = 0, ties = 0, losses = 0, failures = 0;
let xArmWins = 0, xArmDelta = 0;
const laneStart = Date.now();

all.forEach((p, idx) => {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = systasisEncode(text, 'o200k_base');
  let roundtrip: boolean | 'refuses' = 'refuses';
  try { roundtrip = systasisDecode(r.message) === text; } catch { roundtrip = r.arm === 'frontier' ? 'refuses' : false; }
  let reader8: boolean | 'refuses' = 'refuses';
  try { reader8 = systasisReadFromSpec(r.message).decoded === text; } catch { reader8 = r.arm === 'frontier' ? 'refuses' : false; }

  const fr = frontier.get(p)!;
  const x10 = x210.get(p)!;
  const x11 = x211.get(p)!;
  const exact = r.decoded === text;
  const deltaVsX211 = x11.tokens - r.messageTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.xarms.length) { xArmWins++; xArmDelta += deltaVsX211; }
  if (!exact || roundtrip === false || reader8 === false) failures++;
  if (r.messageTokens > r.diarthrosisTokens) {
    failures++;
    console.error(`REGRESSION: ${p} x212=${r.messageTokens} > x211=${r.diarthrosisTokens}`);
  }
  if (r.diarthrosisTokens !== x11.tokens) {
    console.warn(`NOTE: ${p} fresh diarthrosisTokens=${r.diarthrosisTokens} vs receipt=${x11.tokens}`);
  }
  corpusFrontier += fr;
  corpusX210 += x10;
  corpusX211 += x11.tokens;
  corpusX212 += r.messageTokens;

  const rec = {
    path: p,
    systasisTokens: r.messageTokens,
    arm: r.arm,
    xarms: r.xarms,
    darms: r.darms,
    sarms: r.sarms,
    diarthrosisTokens: r.diarthrosisTokens,
    x211Tokens: x11.tokens,
    deltaVsX211,
    x210Tokens: x10,
    frontierTokens: fr,
    exact,
    roundtrip,
    reader8,
    ms: Date.now() - t,
    note: r.note,
  };
  fs.writeSync(partFd, JSON.stringify(rec) + '\n');
  fs.fsyncSync(partFd);
  console.log(`[${((Date.now() - laneStart) / 1000).toFixed(0)}s] lane ${idx + 1}/${all.length} ${r.arm.padEnd(22)} x212=${String(r.messageTokens).padStart(5)} x211=${String(x11.tokens).padStart(5)} d=${String(deltaVsX211).padStart(4)} exact=${exact} rt=${roundtrip} r8=${reader8} ${p}`);
});
fs.closeSync(partFd);
console.log(`SUMMARY lanes=${all.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} x210=${corpusX210} x211=${corpusX211} x212=${corpusX212} deltaVsX211=${corpusX211 - corpusX212} lanesWithXArms=${xArmWins} xArmDelta=${xArmDelta} failures=${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
