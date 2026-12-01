process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { ptychionEncode, ptychionDecode } from '../../src/lib/omega/ptychion';
// bundle canary: the fail-closed dispatch fix (v2) must be present in this bundle
const elachSrc = fs.readFileSync('src/lib/omega/ptychion.ts','utf8');
if (!elachSrc.includes('neither arm family could read this wire') || !elachSrc.includes('d !== message')) {
  console.error('CANARY FAILED: ptychion.ts is not the fail-closed-dispatch build; refusing to produce receipts');
  process.exit(2);
}
// Receipts environment: OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
// (the same environment the X200/X204 receipts were generated in). The X74 memo is an exact
// cache; it is disabled here only for A/B purity with the receipts, not for correctness.
const shard = process.argv[2] !== undefined ? Number(process.argv[2]) : 0;
const nshards = process.argv[3] !== undefined ? Number(process.argv[3]) : 1;
const all = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const lanes = all.filter((_, i) => i % nshards === shard);
console.error(`shard ${shard}/${nshards}: ${lanes.length} lanes`);
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); receipts.set(d.path, d.tokens);
}
const x204 = new Map<string, { tokens: number; arms: string[] }>();
for (const line of fs.readFileSync('bench/x204/verify.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x204.set(d.path, { tokens: d.tokens, arms: d.arms });
}
// Incremental receipts: every finished lane is appended and fsynced as it
// completes, so a stopped or timed-out run still leaves usable evidence on disk.
const partPath = `bench/x208/receipts/ptychion-all-29.part-${String(shard).padStart(2,'0')}.jsonl`;
fs.writeFileSync(partPath, '');
const partFd = fs.openSync(partPath, 'a');
let corpusFrontier = 0, corpusPtychion = 0, corpusPrologos = 0, wins = 0, ties = 0, losses = 0;
let vsPrologosWins = 0, vsPrologosDelta = 0, failures = 0;
const laneStart = Date.now();
lanes.forEach((p, idx) => {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = ptychionEncode(text, 'o200k_base');
  // The dispatch is DESIGNED to refuse wires neither arm family can read (the
  // canonical parent passthrough, e.g. the identity lanes). A refusal is
  // expected exactly when the shipped arm is 'frontier'; anything else is a failure.
  let roundtrip: boolean | 'refuses' = 'refuses';
  try {
    roundtrip = ptychionDecode(r.message) === text;
  } catch {
    roundtrip = r.arm === 'frontier' ? 'refuses' : false;
  }
  const fr = receipts.get(p)!;
  const x2 = x204.get(p);
  let extra = '';
  if (x2 && x2.tokens !== r.prologosTokens) {
    extra += ` PROLOGOS-MISMATCH x204=${x2.tokens} fresh=${r.prologosTokens}`;
    failures++;
  }
  corpusFrontier += fr; corpusPtychion += r.messageTokens; corpusPrologos += r.prologosTokens;
  if (r.messageTokens < fr) wins++; else if (r.messageTokens === fr) ties++; else losses++;
  if (r.messageTokens < r.prologosTokens) vsPrologosWins++;
  vsPrologosDelta += r.prologosTokens - r.messageTokens;
  const exact = r.decoded === text;
  if (!exact || roundtrip === false) failures++;
  const rec = { path: p, ptychionTokens: r.messageTokens, arm: r.arm, prologosTokens: r.prologosTokens, austereTokens: r.austereTokens, ptychionFoldTokens: r.ptychionTokens, frontierTokens: fr, exact, roundtrip, ms: Date.now()-t, note: r.note };
  fs.writeSync(partFd, JSON.stringify(rec) + '\n');
  fs.fsyncSync(partFd);
  console.log(`[${((Date.now()-laneStart)/1000).toFixed(0)}s] lane ${idx+1}/${lanes.length} ${r.arm.toUpperCase().padEnd(8)} ptychion=${String(r.messageTokens).padStart(5)} prologos=${String(r.prologosTokens).padStart(5)} austere=${String(r.austereTokens).padStart(5)} frontier=${String(fr).padStart(5)} exact=${exact} roundtrip=${roundtrip} ${p}${extra}`);
});
fs.closeSync(partFd);
console.log(`SUMMARY lanes=${lanes.length} wins=${wins} ties=${ties} losses=${losses} corpus frontier=${corpusFrontier} prologos=${corpusPrologos} ptychion=${corpusPtychion} delta=${corpusFrontier - corpusPtychion} vsPrologosWins=${vsPrologosWins} vsPrologosDelta=${vsPrologosDelta} failures=${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
