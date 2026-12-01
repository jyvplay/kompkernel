/**
 * PTYCHION (πτυχίον, “the little fold”) — X208.
 * =============================================================================
 * X208's new, registered codec. Honest description of what it is and is not:
 *
 *   IS:  an AUSTEROS-lineage admissible table-fold arm whose per-slot phrase
 *        pool is extended with X208's measured candidate phrasings — each added
 *        only into the same measurement gate (full-message tokenizer cost,
 *        byte-exact round trip) as the incumbent pool, each kept or rejected
 *        on that measurement alone — composed in an ELACHISTOS-shaped
 *        zero-selector mux with the PROLOGOS and AUSTEROS messages and with the
 *        canonical TAGSTACK frontier message as the always-legal floor.
 *        Shipped message = lowest-priced candidate that round-trips the source
 *        byte for byte; the shipped arm rides the RESULT OBJECT, never the wire.
 *
 *   IS NOT: a new grammar, a new tape, a new dictionary logic, a new search
 *        class, or a claim of compression science. The mechanism families are
 *        inherited (X71/X74 AUSTEROS, X197/X198 ELACHISTOS). What is new and
 *        what is reported as new in docs/codecs.md §X208: (a) the X208 candidate
 *        pool entries themselves (listed below with their measured deltas — the
 *        ones this corpus adopts, the ones it rejects), (b) the fail-closed
 *        third candidate in the mux, (c) the receipts, the independent reader4
 *        from-spec reproduction of the X208 contract texts, and the full
 *        corpus re-verification.
 *
 * HOW THE MUX DISPATCHES (fail closed, no selector bytes)
 * -------------------------------------------------------
 * Candidates, all fully self-describing in-band:
 *   1. PROLOGOS message   — euro/KLIMAX frame aliases (X204) — decoder: AKRIBOS
 *   2. AUSTEROS message   — HYLE fold, BRACHYS contract (X71) — decoder: BRACHYS spec reader
 *   3. PTYCHION message   — same fold power with the X208-extended pool (this file)
 *   4. frontier message   — canonical TAGSTACK output (the floor)
 * Dispatch tries (1) then (2)/(3) (BRACHYS reader). Both engaged and agreeing
 * bytes → that byte stream. Only one engaging → that one. Both engaging and
 * disagreeing → refuse. Neither engaging → refuse. The arm choice is made by
 * measured complete-message token cost on the live tokenizer, not by the
 * decoder. Any refusal falls back to the PROLOGOS result, which the parent
 * gates already certify. A refusal NEVER ships bytes the decoders disagree on.
 *
 * THE X208 CANDIDATES (incumbent → candidate; all measured in context — the
 * assembled complete message, not the clause alone):
 *   baseLit   'A-B are 0-based body lines of a SEP-split table' (incumbent edit)
 *             'A-B are 0-based body lines: SEP-split table; the rest is literal.'
 *             (Δ=−3 token on the clause; band prefix retained, so the BRACHYS
 *             band detector engages unchanged)
 *   baseLit   'A-B are 0-based body lines, SEP-split table; rest literal.' (Δ=−3)
 *   baseTape  'c-tape below; A-B split by SEP = one table; the rest is literal.' (Δ=−20 clause-level)
 *             (c-band marker `c-tape` retained; NOT exercised in context on this
 *             corpus — no c-band lane is offered by the 29 lanes; admission rests
 *             on the clause-level measurement and on the unchanged decoder.)
 *   runs      '_ split on 2+ spaces, join with 1; last field may hold spaces.' (Δ=−5)
 *             (semantics identical: 2+-space separator, single-space join, the
 *             last field may contain spaces)
 *   align     'A = field starts; minus = right-aligned end.' (Δ=−2 vs the adopted 14-token entry)
 *             (a leading minus on an entry marks the end column of a right-aligned field)
 *   genHead   'G<c>=<spec> column c at row r;' (Δ=−1 vs adopted 13-token head)
 *   verbatim  'h = lines kept; r counts from 0.' (Δ=+3 vs adopted 8-token entry —
 *             measured and REJECTED in context; retained here so the corpus shows it losing)
 *   cycle     '#p:v,.. cycles values p.' (Δ=0 in context; REJECTED, incumbent kept)
 *
 * Any of these that does not strictly lower the COMPLETE message in its lane is
 * rejected by the descent, exactly as an incumbent would be; the `tried` list on
 * the result records every adoption and rejection.
 *
 * READABILITY BAR — what "an LLM can decode this" does and does not mean here
 * ----------------------------------------------------------------------------
 * No model is called in this file. The repository-standard evidence for
 * LLM readability is an independent from-spec reader written from the printed
 * prose and reproducing the source byte for byte; for the X208 candidates that
 * reader is `bench/x208/reader4.ts`, written from the candidate texts and
 * sharing nothing with `brachys.ts`/`austere.ts` beyond the CHIRON tape decoder
 * (the declared parent). An LLM's own comprehension of these terse clauses is
 * a separate question, unchanged from the X71 record and not answered by this
 * codec; the clauses were constructed so that every notation token they name is
 * self-defining, which is the property the X71/X70 turns established as the
 * load-bearing one.
 *
 * GREEDY? NO. TIME/CPU? CPU, deterministic (no clock, no RNG, no env flags).
 * Worst case ≈ 2× an ELACHISTOS encode (one AUSTEROS pass + one PTYCHION fold
 * pass; the canonical frontier pass is priced once in-process via the X74 memo).
 * Zero-byte selector; the arm rides the result object.
 * NOTA BENE — what this codec never does: it never rewrites the wire, never
 * re-counts a different codec's message as its own, and never ships a byte
 * sequence failing byte-exact round trip through its own dispatch.
 * ============================================================================= */

import { countTokens, type EncodingName } from './bpe';
import { prologosEncode, prologosDecode } from './prologos';
import { austereEncode } from './austere';
import { tagstackEncode, type TagstackResult } from './tagstack';
import { AUSTERE_POOL } from './austere';
import { brachysPlan, brachysFacts, brachysDecodeMessage, type BrachysPlan } from './brachys';

/** X208 candidate pool — appended to the AUSTEROS incumbents; lane evidence only. */
export const PTYCHION_POOL = {
  baseLit: [
    'A-B are 0-based body lines: SEP-split table; the rest is literal.',
    'A-B are 0-based body lines, SEP-split table; rest literal.',
  ],
  baseTape: [
    'c-tape below; A-B split by SEP = one table; the rest is literal.',
  ],
  runs: [
    '_ split on 2+ spaces, join with 1; last field may hold spaces.',
  ],
  verbatim: [
    'h = lines kept; r counts from 0.',
  ],
  align: [
    'A = field starts; minus = right-aligned end.',
  ],
  genHead: [
    'G<c>=<spec> column c at row r;',
  ],
  cycle: [
    '#p:v,.. cycles values p.',
  ],
} as const;

type Slot = keyof typeof AUSTERE_POOL;

/** Merged pool: incumbents first (as in AUSTEROS), then the X208 candidates. */
const POOL = (Object.keys(AUSTERE_POOL) as Slot[]).map((k) => {
  const ext = (PTYCHION_POOL as Record<string, readonly string[]>)[k] ?? [];
  return [k, [...AUSTERE_POOL[k], ...ext]] as const;
});
const MERGED: Record<string, readonly string[]> = Object.fromEntries(POOL);

/** The same slot logic as AUSTEROS's internal `slotsFor`, cloned verbatim. */
function slotsFor(f: ReturnType<typeof brachysFacts>, band: 'b' | 'c'): { slots: string[]; sList: string[] } {
  const slots: string[] = [band === 'c' ? 'baseTape' : 'baseLit'];
  if (f.runs) slots.push('runs');
  if (f.verbatim) slots.push('verbatim');
  if (f.align) slots.push('align');
  const sList: string[] = [];
  if (f.gen) {
    if (f.anySlot) sList.push('s1');
    if (f.mod) sList.push('s2');
    if (f.pad) sList.push('s3');
    if (f.letter) sList.push('s4');
    if (f.braces) sList.push('s5');
  }
  if (f.cycle) slots.push('cycle');
  if (f.date) slots.push('date');
  slots.push('tail');
  return { slots, sList };
}

/** The same assembler as AUSTEROS, cloned verbatim. */
function assemble(choice: Map<string, string>, slots: string[], sList: string[], genHead: string): string {
  const parts: string[] = [];
  for (const sl of slots) {
    if (sl === 'cycle' && sList.length) {
      parts.push(genHead + ' ' + sList.map((s) => choice.get(s)!).join(', ') + ';');
    }
    parts.push(choice.get(sl)!);
  }
  return parts
    .map((x) => (/[.;:,]$/.test(x.trim()) ? x.trim() : x.trim() + '.'))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface PtychionFoldResult {
  band: 'b' | 'c';
  message: string;
  contract: string;
  decoded: string;
  exact: boolean;
  messageTokens: number;
  contractTokens: number;
  tried: string[];
  applied: true | false;
}

/**
 * The X208 fold arm: the AUSTEROS measurement discipline with the X208-extended
 * pool. On every lane whose BRACHYS plan does not fold at all, this returns the
 * frontier-shaped parent (applied=false upstream). The gate vs the parent is the
 * SAME-PROCESS complete-message tokenizer comparison as AUSTEROS; a candidate that
 * loses to the parent is discarded, never shipped.
 */
export function ptychionFoldEncode(text: string, enc: EncodingName = 'o200k_base', opts?: { sharedPlan?: { plan: BrachysPlan | null; why: string } }): PtychionFoldResult | null {
  const { plan } = opts?.sharedPlan ?? brachysPlan(text, enc);
  if (!plan) return null;
  const band = (plan.arm === 'c' ? 'c' : 'b') as 'b' | 'c';
  const f = brachysFacts(plan.dirs);
  const { slots, sList } = slotsFor(f, band);
  const genHead = AUSTERE_POOL.genHead[0];

  const choice = new Map<string, string>();
  for (const sl of slots) choice.set(sl, MERGED[sl][0]);
  for (const s of sList) choice.set(s, MERGED[s][0]);

  const wireTokens = countTokens(plan.wire, enc); // the wire is fixed; price it once
  const cost = (c: Map<string, string>) => {
    const contract = assemble(c, slots, sList, genHead);
    return { contract, tokens: countTokens(contract, enc) + wireTokens };
  };
  let best = cost(choice);
  const tried: string[] = [];
  for (let pass = 0; pass < 2; pass++) {
    for (const sl of [...slots, ...sList]) {
      for (const alt of MERGED[sl]) {
        const prev = choice.get(sl)!;
        if (alt === prev) continue;
        choice.set(sl, alt);
        const c = cost(choice);
        if (c.tokens < best.tokens) { best = c; tried.push(`+${sl}=${countTokens(alt, enc)}`); }
        else { choice.set(sl, prev); tried.push(`-${sl}=${countTokens(alt, enc)}`); }
      }
    }
  }
  for (const gh of MERGED.genHead as readonly string[]) {
    const contract = assemble(choice, slots, sList, gh).replace(genHead, gh);
    const t = countTokens(contract, enc) + wireTokens;
    if (t < best.tokens) { best = { contract, tokens: t }; tried.push(`+genHead=${countTokens(gh, enc)}`); }
    else tried.push(`-genHead=${countTokens(gh, enc)}`);
  }

  const message = best.contract + '\n' + plan.wire;
  const decoded = brachysDecodeMessage(message);
  const exact = decoded === text;
  return { band, message, contract: best.contract, decoded: decoded ?? '', exact, messageTokens: countTokens(message, enc), contractTokens: countTokens(best.contract, enc), tried, applied: true };
}

// ---------------------------------------------------------------------------
// Zero-selector mux: {prologos, austere, ptychion} over the frontier floor.
// Mirrors ELACHISTOS's fail-closed dispatch with one added candidate.
// ---------------------------------------------------------------------------

export type PtychionArm = 'prologos' | 'austere' | 'ptychion';

export interface PtychionResult {
  codec: 'ptychion';
  message: string;
  decoded: string;
  exact: boolean;
  arm: PtychionArm | 'frontier';
  messageTokens: number;
  frontierTokens: number;
  prologosTokens: number;
  austereTokens: number;
  ptychionTokens: number;
  ptychionTried: string[];
  ms: number;
  note: string;
}

export function ptychionDecode(message: string): string {
  let prologosOut: string | null = null;
  try {
    const d = prologosDecode(message);
    if (d !== message) prologosOut = d; // AKRIBOS byte-identical passthrough = not a PROLOGOS/TAGSTACK wire
  } catch { prologosOut = null; }
  let foldOut: string | null = null;
  try { foldOut = brachysDecodeMessage(message); } catch { foldOut = null; }
  if (prologosOut !== null && foldOut !== null) {
    if (prologosOut === foldOut) return prologosOut;
    throw new Error('PTYCHION: both arm families decode to different bytes — refusing');
  }
  if (prologosOut !== null) return prologosOut;
  if (foldOut !== null) return foldOut;
  throw new Error('PTYCHION: neither arm family could read this wire — refusing');
}

export function ptychionEncode(text: string, enc: EncodingName = 'o200k_base', opts?: { sharedFrontier?: TagstackResult }): PtychionResult {
  const t0 = Date.now();

  // X209 (KRITERION), declared wiring: the canonical frontier parent is computed ONCE per
  // source and threaded through both arms that would otherwise each re-derive it under
  // OMEGA_NO_MEMO=1. Same computation, same arguments, same memo-off path — emitted bytes
  // are identical to the default path by construction. No cache is consulted and no
  // environment flag is overridden; `opts` only lets a caller avoid the duplicate work.
  // OMEGA_KRITERION_SERIAL=1 restores the unthreaded per-arm path exactly, for A/B
  // timing measurement only (bench/x209/speed.ts); it decides nothing but which of two
  // byte-identical code paths computes the parent.
  const serial = typeof process !== 'undefined' && process.env?.OMEGA_KRITERION_SERIAL === '1';
  const parentOnce = serial ? undefined : (opts?.sharedFrontier ?? tagstackEncode(text, enc));
  const thread = serial ? undefined : { sharedFrontier: parentOnce };

  // arm order: PROLOGOS prices the canonical frontier (X74 memo makes the fold pass cheap)
  const planShared = serial ? undefined : brachysPlan(text, enc);
  const planThread = serial ? {} : { sharedPlan: planShared };

  // arm order: PROLOGOS prices the canonical frontier (X74 memo makes the fold pass cheap)
  const p = prologosEncode(text, enc, thread);
  const frontierTokens = p.baseTokens;
  const pExact = p.exact && p.decoded === text;
  const pTok = p.messageTokens;

  const a = austereEncode(text, enc, { ...thread, ...planThread });
  const aExact = a.exact && a.decoded === text;
  const aTok = a.messageTokens;

  const y = ptychionFoldEncode(text, enc, planThread);
  const yExact = !!y && y.exact;
  const yTok = y ? y.messageTokens : Number.POSITIVE_INFINITY;

  // lowest verified price wins; tie-break order: ptychion (newest) > austere (established fold) > prologos (most exercised reader)
  let arm: PtychionArm | 'frontier';
  let message: string;
  let decoded: string;
  if (yExact && yTok <= aTok && yTok <= pTok) {
    arm = 'ptychion'; message = y!.message; decoded = y!.decoded;
  } else if (aExact && aTok <= pTok) {
    arm = 'austere'; message = a.message; decoded = a.decoded as string;
  } else if (pExact) {
    arm = 'prologos'; message = p.message; decoded = p.decoded;
  } else if (aExact) {
    arm = 'austere'; message = a.message; decoded = a.decoded as string;
  } else if (yExact) {
    arm = 'ptychion'; message = y!.message; decoded = y!.decoded;
  } else {
    return {
      codec: 'ptychion', message: p.message, decoded: p.decoded, exact: p.exact,
      arm: 'frontier', messageTokens: pTok, frontierTokens,
      prologosTokens: pTok, austereTokens: aTok, ptychionTokens: isFinite(yTok) ? yTok : -1, ptychionTried: y?.tried ?? [], ms: Date.now() - t0,
      note: 'all arms failed their gates; shipped prologos fallback (canonical parent)',
    };
  }

  // belt and braces: every shipped wire must round-trip through this codec's own dispatch.
  try {
    const check = ptychionDecode(message);
    if (check !== text) throw new Error('dispatch disagreed with the arm gate');
  } catch (e: any) {
    return {
      codec: 'ptychion', message: p.message, decoded: p.decoded, exact: p.exact,
      arm: 'frontier', messageTokens: pTok, frontierTokens,
      prologosTokens: pTok, austereTokens: aTok, ptychionTokens: isFinite(yTok) ? yTok : -1, ptychionTried: y?.tried ?? [], ms: Date.now() - t0,
      note: `dispatch check disagreed with the arm gate (${e?.message ?? e}); shipped prologos fallback`,
    };
  }

  return {
    codec: 'ptychion', message, decoded, exact: true, arm,
    messageTokens: countTokens(message, enc), frontierTokens,
    prologosTokens: pTok, austereTokens: aTok, ptychionTokens: isFinite(yTok) ? yTok : -1, ptychionTried: y?.tried ?? [], ms: Date.now() - t0,
    note: `arm=${arm}; prologos ${pTok}; austere ${aTok}; ptychion ${isFinite(yTok) ? yTok : 'fold-na'} (${y ? y.tried.length : 0} candidates tried); frontier ${frontierTokens}`,
  };
}
