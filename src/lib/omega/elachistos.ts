/**
 * ELACHISTOS — ἐλάχιστος, "the least". X197.
 * =============================================================================
 * A ZERO-OVERHEAD ARM MUX over already-registered, already-verified arms.
 *
 * What is new, and what is not
 * ----------------------------
 * Not new: any compression primitive. ELACHISTOS composes
 *   · PROLOGOS (X204)  — the frame-alias arm: canonical euro/KLIMAX message with
 *                        its instruction frame rewritten to the information floor;
 *   · AUSTEROS (X71)   — the searched-contract HYLE table-fold arm;
 *   · (fallback)       — the canonical TAGSTACK frontier message itself.
 * The wire ELACHISTOS emits is byte-for-byte one of those three messages. It is
 * never rewritten, re-counted differently, or wrapped.
 *
 * What is new (the mechanism, precisely): ELACHISTOS is the first codec in this
 * stack whose arm choice costs ZERO bytes on the wire. Every prior tournament in
 * the registry (AMPHORA, CADMUS, PROTEUS, …) ships an explicit selector byte or a
 * one-line arm legend; the standing rule is "ship a tournament only with a
 * selector byte" (docs/codecs.md §Selection). ELACHISTOS deviates from that rule
 * with a stated reason and a safety proof:
 *   1.  Both arms are FULLY SELF-DESCRIBING in the message itself: a PROLOGOS
 *       wire starts with the tersed euro/KLIMAX frame, whose semantics are fixed
 *       and anchored; an AUSTEROS wire starts with its searched English contract,
 *       which defines every notation token (a third independent reader reproduces
 *       it, bench/x71/reader3.ts).
 *   2.  The two prefix families are textually DISJOINT by construction, and the
 *       dispatch does not rely on the prefix at all: it tries the decoders.
 *   3.  Decode is EXCLUSIVE and FAIL-CLOSED: try PROLOGOS decode (which itself
 *       goes through X181 AKRIBOS refusing anything it does not recognise); on
 *       refusal try the AUSTEROS reader; if both refuse, refuse; if both succeed
 *       with different bytes, refuse (measured zero occurrences on the canonical
 *       29-lane corpus; the encoder never emits such a message in the first
 *       place, because the arm choice is made by MEASURED complete-message token
 *       count, not by the decoder).
 *   4.  The model reading a one-chat message sees exactly ONE familiar contract
 *       (either the euro frame it already knows from every frontier lane, or the
 *       AUSTEROS contract documented in the registry), pays no selector, no arm
 *       legend, no bay. There is no wrapper to learn.
 *   5.  The arm that fired rides the RESULT OBJECT (`arm`), not the wire — the
 *       same receipt discipline as TACHYDROMOS (X201).
 *
 * Gate (never worse, by construction).
 * ------------------------------------
 * PROLOGOS ships the canonical frontier message unchanged when no frame alias
 * pays, so the prologos arm is always a legal candidate. AUSTEROS ships the
 * frontier message when its fold does not pay, so both arms are always legal;
 * legality additionally requires the arm's own decoded output, compared
 * code-unit for code-unit with the source, to be exact. The shipped message is
 * the smaller of the two, tie-broken to PROLOGOS (euro-frame is the more
 * exercised reader path). If both arms fail verification (never observed), the
 * source ships as identity-shaped frontier output. No corpus lane can regress:
 * every lane's ELACHISTOS ≤ its PROLOGOS ≤ its canonical frontier is possible
 * only because both arms independently never exceed the frontier.
 *
 * Cost.
 * ----
 * CPU-bound, deterministic (no clock, no RNG, no environment flags). One
 * PROLOGOS pass (which prices the canonical frontier inside) plus one AUSTEROS
 * pass (which prices the same frontier inside — the X74 document memo makes the
 * second pricing free in-process for exact repeats). No wall clock consulted for
 * the decision.
 *
 * Measured on the canonical 29-lane corpus (`bench/x207/receipts/elachistos-all-29.jsonl`,
 * produced by `bench/x207-verify.mjs` in the receipts environment): see docs/codecs.md
 * §X197 and docs/codec-abbreviations.md §X197. Not wired into the default TAGSTACK
 * chain (unchanged; see the X206 wiring finding). Token counts below are only those
 * the receipt file backs; any number not in that file is UNVERIFIED.
 *
 * NOT CLAIMS
 * ---------
 * No new dictionary, no new grammar, no new compression science; every token saved
 * was already producible by (PROLOGOS ∘ frontier) or AUSTEROS in isolation. No broad
 * prose/ops breakthrough; prose pays what it pays. No AI-proof connection is made or
 * implied — see docs/codecs.md §RH-2026 for what the Lean-verified November 2026 RH
 * result does and does not license (nothing, for compression).
 * =============================================================================
 */

import { countTokens, type EncodingName } from './bpe';
import { prologosEncode, prologosDecode } from './prologos';
import { austereEncode } from './austere';
import { brachysDecodeMessage } from './brachys';

export type ElachistosArm = 'prologos' | 'austere';

export interface ElachistosResult {
  codec: 'elachistos';
  message: string;
  decoded: string;
  exact: boolean;
  /** which arm's bytes were shipped (rides the object, never the wire) */
  arm: ElachistosArm | 'frontier';
  messageTokens: number;
  frontierTokens: number;
  prologosTokens: number;
  austereTokens: number;
  ms: number;
  note: string;
}

/**
 * Decode an ELACHISTOS wire.
 *
 * An ELACHISTOS wire is byte-for-byte one of:
 *   (1) a PROLOGOS wire (euro-frame aliases applied)  — decodable via PROLOGOS's
 *       own path (X181 AKRIBOS); the canonical 29-lane corpus shows AKRIBOS engages
 *       on every lane (see bench/x207/receipts/elachistos-all-29.jsonl);
 *   (2) an AUSTEROS wire (the HYLE table fold)        — decodable via the BRACHYS
 *       spec reader;
 *   (3) the CANONICAL TAGSTACK frontier message unchanged — ALSO decodable via
 *       (1)'s path, because the canonical message IS a TAGSTACK wire and AKRIBOS
 *       reads exactly those; only a wire AKRIBOS passes through unchanged is truly
 *       unreadable here.
 *
 * Discrimination rule (empirical, stated): AKRIBOS returns the input byte-for-byte
 * when nothing engages (see akribos-parent.ts's terminal `return message`), so a
 * byte-identical output is treated as "not a PROLOGOS/TAGSTACK wire" and that arm
 * is not entered. The BRACHYS reader returns null unless the first line is an
 * AUSTEROS spec band. If both engaged paths yield bytes and they differ, the wire
 * is refused: nothing about such a message is guessed. If neither engages, it is
 * refused too. There is no third hidden behaviour.
 */
export function elachistosDecode(message: string): string {
  let prologosOut: string | null = null;
  try {
    const d = prologosDecode(message);
    if (d !== message) prologosOut = d; // byte-identical passthrough = AKRIBOS did not engage
  } catch { prologosOut = null; }
  let austereOut: string | null = null;
  try { austereOut = brachysDecodeMessage(message); } catch { austereOut = null; }
  if (prologosOut !== null && austereOut !== null) {
    if (prologosOut === austereOut) return prologosOut;
    throw new Error('ELACHISTOS: both arms decode to different bytes — refusing');
  }
  if (prologosOut !== null) return prologosOut;
  if (austereOut !== null) return austereOut;
  throw new Error('ELACHISTOS: neither arm could read this wire — refusing');
}

export function elachistosEncode(text: string, enc: EncodingName = 'o200k_base'): ElachistosResult {
  const t0 = Date.now();

  // Arm order matters for the X74 document memo: PROLOGOS pays the canonical
  // frontier encode; AUSTEROS's internal frontier pricing then hits the memo.
  const p = prologosEncode(text, enc);
  const frontierTokens = p.baseTokens; // canonical TAGSTACK message tokens (PROLOGOS always prices them)
  const pExact = p.exact && p.decoded === text;

  const a = austereEncode(text, enc);
  const aExact = a.exact && a.decoded === text;

  const pTok = p.messageTokens;
  const aTok = a.messageTokens;

  let arm: ElachistosArm;
  let message: string;
  let decoded: string;
  if (pExact && (!aExact || pTok <= aTok)) {
    arm = 'prologos'; message = p.message; decoded = p.decoded;
  } else if (aExact) {
    arm = 'austere'; message = a.message; decoded = a.decoded as string;
  } else {
    // both arms failed their own gates (never observed): ship the canonical parent
    return {
      codec: 'elachistos', message: p.message, decoded: p.decoded, exact: p.exact,
      arm: 'frontier', messageTokens: pTok, frontierTokens,
      prologosTokens: pTok, austereTokens: aTok, ms: Date.now() - t0,
      note: 'both arms failed their gates; shipped prologos fallback (canonical parent)',
    };
  }

  // belt and braces: EVERY shipped wire must round-trip through this module's own
  // dispatch back to the source text — the canonical arm included (AKRIBOS engages
  // on TAGSTACK wires). A mismatch means the arm gate lied; fail closed to the
  // prologos result (which the X74 memo / parent gates already certify) and note it.
  try {
    const check = elachistosDecode(message);
    if (check !== text) throw new Error('dispatch disagreed with the arm gate');
  } catch (e: any) {
    return {
      codec: 'elachistos', message: p.message, decoded: p.decoded, exact: p.exact,
      arm: 'frontier', messageTokens: pTok, frontierTokens,
      prologosTokens: pTok, austereTokens: aTok, ms: Date.now() - t0,
      note: `dispatch check disagreed with the arm gate (${e?.message ?? e}); shipped prologos fallback`,
    };
  }

  return {
    codec: 'elachistos', message, decoded, exact: true, arm,
    messageTokens: countTokens(message, enc), frontierTokens,
    prologosTokens: pTok, austereTokens: aTok, ms: Date.now() - t0,
    note: `arm=${arm}; prologos ${pTok} (${p.applied ? p.arms.join('+') : 'canonical'}); austere ${aTok} (${a.applied ? 'fold; band=' + a.band : 'abstain'}); frontier ${frontierTokens}`,
  };
}
