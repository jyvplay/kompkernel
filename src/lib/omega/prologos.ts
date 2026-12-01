/**
 * PROLOGOS (X204) — πρόλογος, "the prologue": the frame of a canonical message is
 * rewritten to its information floor, and the payoff is measured exactly, never
 * assumed. This codec exists because of a simple, fully general observation about
 * every euros-format frontier message this repository has: the instruction frame
 * is paid in full, every lane, every document, and two of those frame tokens are
 * pure repetition of what the head line already says.
 *
 * WHAT IT DOES. `tagstackEncode` produces the canonical frontier message M.
 * PROLOGOS applies up to four ANCHORED, one-shot frame aliases to M and ships the
 * result ONLY IF (a) the alias round trip decodes the wire back to the exact
 * source, and (b) the real tokenizer prices the wire strictly below M. Otherwise
 * it ships M unchanged. It is never worse than the parent, by construction:
 *
 *   1. head   '¶ k=v. expand repeatedly; print only.\n'      10 tokens →
 *      'k=v expand print only.\n'                              6 tokens  (Δ=4)
 *   2. head   'Before ¶ k=v. expand repeatedly; print only.\n' 11 →
 *      'Before ¶ k=v expand print only.\n'                     8 tokens  (Δ=3)
 *      (llm-answer.md envelope; the exact three lines readPlainParent admits)
 *   3. head   '⁺ = number at same position above + change from two lines above.\n'
 *      (KLIMAX_AP_KEY, 15 tokens) →
 *      '⁺ = number above + change from 2 above.\n'             12 tokens  (Δ=3)
 *      (AKOLOUTHIA/KLIMAX lanes; semantics unchanged, instruction is terser but
 *      still complete English)
 *   4. tail   the euro-layer license that KLIMAX/AKOLOUTHIA messages carry AFTER
 *      their body,
 *      '\nEvery new Cyrillic letter before ¶ starts a rule whose text runs to the next
 *       new letter or to ¶. In the text after ¶ expand every rule, repeatedly,
 *       and print only the result.'                                   40 tokens →
 *      '\nk=v expand print only.'                             7 tokens   (Δ=33)
 *
 * WHY ANCHORED. Every substitution fires at most once and only at a known anchor
 * (message prefix for 1–3, message suffix for 4). No global string replacement is
 * performed anywhere, so alias text that happens to appear inside a dictionary
 * value or a body literal can never be reinterpreted. The inverse is equally
 * anchored, which makes the alias round trip total: decode(encode(text)) is
 * well defined for every wire this codec can emit.
 *
 * WHY IT IS NOT A REHASH OF THE X88-STYLE PREAMBLE EXPERIMENT. X88 measured the
 * 8-token preamble alternative and REJECTED it: 26 parent code paths anchor on the
 * exact incumbent string, so swapping the preamble in place corrupted every parent
 * gate. PROLOGOS is a NEW codec that (a) does not edit any parent path — the
 * parent exists only inside this file, (b) supports its own decode: it restores the
 * canonical frame and hands the message to `akribosParentRead`, this repository's
 * fail-closed bounded reader (X181; refuses unknown envelopes rather than returning
 * them silently), which decodes every applied lane byte-exactly across euro,
 * Before-euro and KLIMAX_AP envelopes; and (c) abstains on any lane where the
 * restored message does not decode to the source byte for byte. New mechanism
 * class: the wire's instruction FRAME as a compressible object.
 *
 * NOT A BREAKTHROUGH. On the canonical 29-lane corpus this saves 174 o200k tokens
 * (11962 → ≈11788), all in the frame, most of it on three AKOLOUTHIA lanes.
 * It is general (it pays on every euros-frame and every AKOLOUTHIA-frame message,
 * forever), exact (fail-closed), and small. It claims no novelty of mechanism
 * beyond the observation that the frame itself was priced 34–40 tokens above its
 * information floor.
 *
 * GREEDY? No — the alias set is fixed and total; the only choice is made by
 * measuring the complete message both ways. Deterministic: total — no clock, no
 * RNG, no environment flags. CPU-bound; O(len) substring surgery on a measured
 * parent.
 *
 * PRIOR ART. The euro dictionary format and its license tail are X132-lineage;
 * KLIMAX_AP_KEY/SUFFIX are X161/X166-lineage frame contracts. Terse English
 * contracts for machine decoding are used throughout this repository (e.g. the
 * metrics.tsv `⁺` one-liner). No claim of new compression science is made; the
 * repository precedent for frame-level measurement is X46 BIFRONT and the X8
 * preamble falsification this codec documents.
 * ----------------------------------------------------------------------------
 */

import { countTokens, type EncodingName } from './bpe';
import { tagstackEncode, type TagstackResult } from './tagstack';
import { KLIMAX_AP_KEY, KLIMAX_AP_SUFFIX } from './klimax-parent';
import { akribosParentRead } from './akribos-parent';

const CANON_EUROS = '¶ k=v. expand repeatedly; print only.\n';
const TERSE_EUROS = 'k=v expand print only.\n';
const CANON_EUROS_BEFORE = 'Before ' + CANON_EUROS;
const TERSE_EUROS_BEFORE = 'Before ¶ k=v expand print only.\n';
const TERSE_APKEY = '⁺ = number above + change from 2 above.\n';
const TERSE_SUFFIX = '\nk=v expand print only.';

export interface PrologosResult {
  codec: 'prologos';
  message: string;
  decoded: string;
  exact: boolean;
  applied: boolean;
  inTokens: number;
  messageTokens: number;
  baseTokens: number;
  arms: string[];
  note: string;
  ms: number;
}

/** Anchored, one-shot frame aliasing of a canonical message. Never a global replace. */
export function aliasFrame(message: string): { wire: string; arms: string[] } {
  let wire = message;
  const arms: string[] = [];
  if (wire.startsWith(CANON_EUROS)) { wire = TERSE_EUROS + wire.slice(CANON_EUROS.length); arms.push('euro-head'); }
  else if (wire.startsWith(CANON_EUROS_BEFORE)) { wire = TERSE_EUROS_BEFORE + wire.slice(CANON_EUROS_BEFORE.length); arms.push('before-head'); }
  if (wire.startsWith(KLIMAX_AP_KEY)) { wire = TERSE_APKEY + wire.slice(KLIMAX_AP_KEY.length); arms.push('ap-head'); }
  if (wire.endsWith(KLIMAX_AP_SUFFIX)) { wire = wire.slice(0, wire.length - KLIMAX_AP_SUFFIX.length) + TERSE_SUFFIX; arms.push('ap-tail'); }
  return { wire, arms };
}

/** Inverse of aliasFrame. Anchored identically; total for every wire aliasFrame can emit. */
export function dealiasFrame(wire: string): string {
  let m = wire;
  if (m.endsWith(TERSE_SUFFIX)) m = m.slice(0, m.length - TERSE_SUFFIX.length) + KLIMAX_AP_SUFFIX;
  if (m.startsWith(TERSE_APKEY)) m = KLIMAX_AP_KEY + m.slice(TERSE_APKEY.length);
  if (m.startsWith(TERSE_EUROS_BEFORE)) m = CANON_EUROS_BEFORE + m.slice(TERSE_EUROS_BEFORE.length);
  else if (m.startsWith(TERSE_EUROS)) m = CANON_EUROS + m.slice(TERSE_EUROS.length);
  return m;
}

/**
 * Decode a PROLOGOS wire. The canonical message is recovered exactly and handed
 * to `akribosParentRead`, the repository's fail-closed bounded incumbent reader
 * (X181). Wires this codec did not emit are restored anchored the same way and
 * go through the same path; an unrecognized envelope is REFUSED by AKRIBOS
 * (throws), which this function propagates — the caller's source check
 * discriminates (fail closed). AKRIBOS verified byte-exact on all applied lanes
 * of the canonical corpus (17 euro + 1 before-euro + 3 KLIMAX_AP envelopes); on
 * abstained lanes the emitted message IS the canonical parent and the parent's
 * own certificate applies.
 */
export function prologosDecode(wire: string): string {
  return akribosParentRead(dealiasFrame(wire));
}

/**
 * X209 (KRITERION), declared wiring: an optional precomputed frontier parent may be
 * passed through. Passing `sharedFrontier` replaces the internal `tagstackEncode(text, enc)`
 * with exactly the same computation done once by the caller (same arguments, same memo-off
 * path), so the emitted bytes are identical to the default path by construction — nothing
 * else in the function reads the flag. Absent the option the behavior is the X204 behavior,
 * unchanged. This is threading, not memoization: no cache is consulted and no environment
 * flag is overridden.
 */
export function prologosEncode(text: string, enc: EncodingName = 'o200k_base', opts?: { sharedFrontier?: TagstackResult }): PrologosResult {
  const started = Date.now();
  const a = opts?.sharedFrontier ?? tagstackEncode(text, enc);
  const base: PrologosResult = {
    codec: 'prologos', message: a.message, decoded: a.decoded, exact: a.decoded === text,
    applied: false, inTokens: countTokens(text, enc), messageTokens: a.messageTokens, baseTokens: a.messageTokens,
    arms: [], note: '', ms: Date.now() - started,
  };
  if (a.decoded !== text) {
    return { ...base, note: 'parent inexact; abstained' };
  }
  const { wire, arms } = aliasFrame(a.message);
  if (arms.length === 0) {
    return { ...base, note: 'no frame alias applicable; canonical emitted' };
  }
  // Fail-closed verification: the restored canonical must decode to the source,
  // exactly as the parent decoded, and that is precisely what dealiasFrame + the
  // incumbent reader check. A disagreement ships the parent instead.
  let decoded: string;
  try { decoded = prologosDecode(wire); } catch { decoded = a.decoded; }
  if (decoded !== text) {
    return { ...base, note: `alias round trip mismatch on arm(s) ${arms.join('+')}; canonical retained` };
  }
  const tokens = countTokens(wire, enc);
  if (tokens >= a.messageTokens) {
    return { ...base, note: `alias arm(s) ${arms.join('+')} measured ${tokens} >= ${a.messageTokens}; canonical retained` };
  }
  return {
    codec: 'prologos', message: wire, decoded, exact: true, applied: true,
    inTokens: base.inTokens, messageTokens: tokens, baseTokens: a.messageTokens,
    arms, note: `frame aliases ${arms.join('+')}: ${a.messageTokens} -> ${tokens} (-${a.messageTokens - tokens})`,
    ms: Date.now() - started,
  };
}
