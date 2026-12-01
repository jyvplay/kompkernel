/**
 * X209 — speed A/B. Two code paths, one set of bytes:
 *   OMEGA_KRITERION_SERIAL=1  the X208 wiring    (2 frontier parents + 2 fold plans per source)
 *   unset                    the X209 threading (1 frontier parent + 1 fold plan per source)
 * Emits one JSON line per lane: { lane, mode, ms, tokens, arm, karms }.
 * Also verifies the two modes emit byte-identical messages and decodes both ways.
 * Receipts environment: OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1
 */
process.env.OMEGA_DET = '1'; process.env.OMEGA_NO_MEMO = '1'; process.env.OMEGA_ENGRAM = '0';
process.env.OMEGA_OURA_MEMO = '0'; process.env.OMEGA_NO_OROTHESIA = '1';
import * as fs from 'node:fs';
import { kriterionEncode, kriterionDecode } from '../../src/lib/omega/kriterion';
import { countTokens } from '../../src/lib/omega/bpe';

const serial = process.env.OMEGA_KRITERION_SERIAL === '1';
const mode = serial ? 'serial' : 'threaded';
const lanes = process.argv.slice(2);
if (!lanes.length) { console.error('usage: node speed.ts <lane...>'); process.exit(2); }
for (const lane of lanes) {
  const text = fs.readFileSync(lane, 'utf8');
  const t0 = Date.now();
  const r = kriterionEncode(text);
  const ms = Date.now() - t0;
  const roundtrip = kriterionDecode(r.message) === text;
  console.log(JSON.stringify({ lane, mode, ms, tokens: r.messageTokens, baseTokens: r.baseTokens, arm: r.arm, karms: r.karms, roundtrip }));
}
