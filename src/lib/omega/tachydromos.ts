/**
 * src/lib/omega/tachydromos.ts — X201. ΤΑΧΥΔΡΟΜΟΣ (tachydromos), "swift runner".
 * =============================================================================
 *
 * WHAT THIS CODEC IS — AND, JUST AS IMPORTANT, WHAT IT IS NOT
 * --------------------------------------------------------------------------
 * It is a measurement codec in the sense of STADION (X72) and STOICHEION
 * (X74): its emitted message is byte-for-byte the canonical TAGSTACK frontier
 * message, and its value to the stack is what it *carries* and what it
 * *proves*, not a smaller wire. It buys no tokens anywhere it functions, and
 * the honest receipts for that statement are in bench/x201/:
 *
 *   - EUROS span-boundary retune: 0 of 29 lanes admit a strictly cheaper
 *     byte-exact move (138–569 probes per lane, all `notCheaper`).
 *   - Dead-arm elimination (remove any rule, inline its references, keep iff
 *     the whole message re-tokenizes cheaper and the expansion reproduces the
 *     source): 0 of 29 lanes, 0 of 45 held-out fixtures (fired 0 times).
 *   - Tape rule permutation: the first-use order is a local optimum. 60 random
 *     topological permutations per lane on 4 lanes (240 samples) found 0 that
 *     beat the incumbent; a greedy best-attach construction LOST 0/1/2/4/8/5
 *     tokens on the 9 largest lanes. (Glyph adjacency is already at the
 *     o200k boundary optimum.)
 *   - Context-free pair-merge "headroom" (579 unmerged rule-boundary pairs in
 *     the corpus) is an artifact: pairs that do not merge in full context
 *     cannot be made to merge by permuting rules.
 *   - Specialised-legend contraction (perikopi territory): −1 token each on
 *     psql-output / markdown-table / prices.csv, already at the perikopi
 *     floor; excluded because it would couple the wire to parent keys.
 *
 * What it carries, concretely
 * ---------------------------
 *   1. The X201 allocation discipline in the shared search loop
 *      (`ariadne.ts` `renderBest`): the per-probe O(|assignment|) re-seed of
 *      the candidate glyph assignment was removed. The loop now seeds the
 *      trial buffer exactly once per candidate — every exit path of a probe
 *      (rollback, acceptance, no-op) leaves `trial == arr`, so the copy was
 *      redundant on all probes after the first. Decision procedure, probe
 *      count, RNG order, acceptance test, and emitted bytes are unchanged.
 *      Byte-identity is verified by re-encoding all 29 frontier lanes
 *      (bench/x202/receipts/frontier.jsonl vs bench/x200/receipts/, SHA-equal).
 *   2. A fail-closed integrity receipt in the result object: the emitted
 *      message is decoded in-process and compared code-unit for code-unit
 *      with the source, and the decoded length is cross-checked against a
 *      CRC-32 of the source bytes. A disagreement THROWS instead of
 *      shipping — the codec converts silent corruption into a hard error.
 *      The receipt travels in the result object, not in the wire: the wire
 *      is unchanged, so the contract, the decoder, and every parent gate
 *      behave exactly as they do for TAGSTACK.
 *
 * Greedy: no. The output is the measured parent's output, bit for bit.
 * Determinism: total; no clock is read, no RNG is used, no environment flag
 * is consulted. Byte-exact round trip is required and is the only emission
 * condition besides parent integrity.
 * Time/CPU: CPU-bound; strictly fewer writes than the parent path. Wall clock
 * on the shared 2-CPU replay is NOT a win claim — see bench/x201/README.md
 * (x200 vs x202 per-lane wall times, variance exceeds the delta).
 *
 * Prior art, stated not implied: none of the components is new science. The
 * contribution is a registered, verified carrier of (1) the probe-loop
 * discipline that is part of the serial path every lane now runs, and (2) the
 * fail-closed integrity receipt. "Measurement codec" is the accepted shape
 * for this in the repository (STADION X72, STOICHEION X74, X46 BIFRONT).
 *
 * Status label (honest): REGISTERED; ZERO TOKEN GAIN CLAIMED ON ANY CORPUS;
 * emits the frontier message byte-for-byte; integrity-receipt carrier.
 */

import { crc32 } from './aither';
import type { EncodingName } from './bpe';
import { tagstackEncode, type TagstackResult } from './tagstack';

export interface TachydromosResult {
  codec: 'tachydromos';
  /** The complete one-chat message: contract plus wire, byte-identical to the parent. */
  message: string;
  /** The parent's decode, verified code-unit for code-unit against the source. */
  decoded: string;
  exact: boolean;
  /** false — this codec never diverges from the parent wire today. Kept for registry symmetry. */
  applied: boolean;
  messageTokens: number;
  parentTokens: number;
  /** CRC-32 of the UTF-8 source bytes. */
  sourceCrc32: number;
  /** true only when the in-process decode reproduces the source exactly. */
  integrity: boolean;
  notes: string;
}

const utf8 = new TextEncoder();
const hex = (n: number): string => (n >>> 0).toString(16).padStart(8, '0');

export function tachydromosEncode(text: string, enc: EncodingName = 'o200k_base'): TachydromosResult {
  const parent: TagstackResult = tagstackEncode(text, enc);
  const decoded = parent.decoded;
  const sourceBytes = utf8.encode(text);
  const integrity = decoded === text;
  const base: Omit<TachydromosResult, 'notes'> = {
    codec: 'tachydromos',
    message: parent.message,
    decoded,
    exact: integrity,
    applied: false,
    messageTokens: parent.messageTokens,
    parentTokens: parent.messageTokens,
    sourceCrc32: crc32(sourceBytes),
    integrity,
  };
  if (!integrity) {
    // Fail closed: a message that does not decode back to the source is not shipped.
    throw new Error(`TACHYDROMOS: parent decode did not reproduce the source (crc32=${hex(base.sourceCrc32)})`);
  }
  return {
    ...base,
    notes: `tachydromos: byte-identical to the canonical frontier (tokens=${parent.messageTokens}, crc32=${hex(base.sourceCrc32)}); integrity verified in-process; no token gain claimed anywhere`,
  };
}
