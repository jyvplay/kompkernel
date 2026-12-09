/**
 * src/lib/omega/bpe.ts
 * =============================================================================
 * REAL BPE GROUND TRUTH + Ω-ATOM ALPHABET CONSTRUCTION
 *
 * Every number this module produces comes from niieani/gpt-tokenizer, a port of
 * OpenAI's tiktoken. No `chars/4`, no word-count heuristics, no estimates.
 *
 * -----------------------------------------------------------------------------
 * THE CHUNK-BOUNDARY INVARIANCE THEOREM (why the atom alphabet is exact)
 * -----------------------------------------------------------------------------
 * tiktoken-family encoders run a regex pre-tokenizer BEFORE any BPE merge.
 * Both cl100k_base and o200k_base split text into chunks where a letter run may
 * be preceded by at most one non-letter/non-digit character, and no alternative
 * can span an interior space. BPE merges are applied strictly WITHIN a chunk.
 *
 * Therefore, if every atom has the shape " " + [A-Za-z]+ :
 *   (1) each atom is exactly one pre-tokenizer chunk;
 *   (2) concatenating atoms cannot create a merge across the boundary, because
 *       the next atom's leading space always starts a new chunk;
 *   (3) so tokens(a1 ‖ a2 ‖ … ‖ an) == tokens(a1) + … + tokens(an).
 * If in addition each atom satisfies encode(atom).length === 1 (verified here
 * against the live tokenizer, not assumed), then the emitted string costs
 * EXACTLY one token per atom — provably, not statistically.
 *
 * Consequence: the envelope carries log2(K) bits per token, where K is the
 * alphabet size. This is the quantity every other text-safe envelope loses on:
 *   base64 / base92 ASCII mash  -> ~1.5-2.6 chars/token * 6.0-6.5 bits/char
 *   CJK / Unicode packing       -> often 2-3 TOKENS PER CHARACTER (inflation)
 *   Ω-atoms                     -> log2(K) bits/token, K measured at runtime
 * =============================================================================
 */

import { epipsephisisTry, epipsephisisRecord, epipsephisisBind } from './epipsephisis';
import {
  encode as encO200k,
  decode as decO200k,
  setMergeCacheSize as setO200kMergeCacheSize,
} from 'gpt-tokenizer/encoding/o200k_base';
import {
  encode as encCl100k,
  decode as decCl100k,
  setMergeCacheSize as setCl100kMergeCacheSize,
} from 'gpt-tokenizer/encoding/cl100k_base';
import { decoder as GPT_TEXT_DECODER } from 'gpt-tokenizer/BytePairEncodingCore';

/* ---------------------------------------------------------------------------
 * DECODER STATE LEAK  (Z49)
 *
 * gpt-tokenizer decodes every token list through ONE module-global
 * TextDecoder in streaming mode and never flushes it. The trailing bytes of
 * an incomplete UTF-8 sequence — the first token of a two-token character such
 * as "≡", or the last id of a vocabulary scan — stay buffered and are silently
 * PREPENDED to the next, unrelated decode call, which then yields "\uFFFD…".
 * ARIADNE's grammar builder checks that per-token strings re-join to the chunk
 * and returns null when they do not, so whether a search arm ran at all
 * depended on what had been decoded earlier in the process. MEASURED
 * (bench/z49/receipts/det-leak.log, OMEGA_DET=1, same input): DAEDALUS gave
 * 787, then 706 on the next call, and 869 after a plain run on another text.
 * Every public decode below therefore starts with a flush and APPENDS the
 * final flush to its own result, which is exactly non-streaming semantics:
 * a token whose bytes end in an incomplete sequence (o200k id 439 = "о" + a
 * dangling 0xD0) decodes to "о\uFFFD" instead of to a counterfeit "о" that
 * the glyph pools would mistake for a one-token character. The per-token
 * walk in tokenStrings keeps the stream open across ITS tokens (so a
 * two-token character still lands, whole, on its second token) and flushes
 * once before and once after.
 * ------------------------------------------------------------------------- */
const flushDecoder = (): string => { try { return GPT_TEXT_DECODER.decode(); } catch { return ''; } };

/* ---------------------------------------------------------------------------
 * MERGE-CACHE OFF  (Z42)
 *
 * gpt-tokenizer memoises BPE merges in a 100 000-entry LRU whose eviction is
 * `mergeCache.keys().next()` + delete. On a long run of evictions that scan is
 * the hot spot: 65.6% of CPU on one 2 KB README encode (node --cpu-prof).
 * The cache is a pure memo of a deterministic function, so turning it off
 * changes no token id.
 *
 * MEASURED (bench/z42/cache-identity.ts, 14-file sample, serial, maxArms 1):
 *   total encode time 256 s (default cache) -> 81 s (cache off), 0.32x.
 *   Prompt identical on 13/14 files. The 14th (dpkg-l) differs only because
 *   wall-clock gates in sub-searches open further on a faster run; under
 *   OMEGA_DET=1 cache-on and cache-off give the same wire hash (bcd1de9b5a12a0e2).
 *   Round-trip decode is exact on all 14 files in both modes.
 * ------------------------------------------------------------------------- */
setO200kMergeCacheSize(0);
setCl100kMergeCacheSize(0);

import { fastCount } from './bpe-fast';
import {
  prolepsisLookup, prolepsisRecord, prolepsisReset, prolepsisDisabled,
  prolepsisStride, type ProlepsisMark,
} from './prolepsis';

/**
 * X72: an exact, allocation-light counter for o200k_base.
 *
 * `node --cpu-prof` on a real 150-line /var/log/dpkg.log put ~75% of the entire
 * stack's runtime inside gpt-tokenizer, and ~48% of it in the per-candidate-pair
 * rank lookup (`getBpeRankFromString` + `binarySearch` + `getRank`), which decodes
 * bytes to UTF-8 and then binary-searches 100k+ byte strings on every merge step.
 * `bpe-fast.ts` answers the same question from a byte-keyed index instead.
 *
 * This is admissible ONLY because it is the same function. `bench/x72/ids.ts`
 * checks 323,192 strings — every fixture's chunks, all Unicode boundary cases,
 * 20,000 fuzzed strings, and all 256 single bytes — against the library's own
 * `encode(...).length`, with **0 mismatches**, including the one place where the
 * library's behaviour differs from its own vocabulary (U+FEFF).
 *
 * OMEGA_FAST_BPE=0 restores the library path exactly.
 */
const FAST_BPE = (() => {
  try {
    return !(typeof process !== 'undefined' && process.env && process.env.OMEGA_FAST_BPE === '0');
  } catch { return true; }
})();

export type EncodingName = 'o200k_base' | 'cl100k_base';

export const ENCODINGS: { key: EncodingName; label: string; models: string }[] = [
  { key: 'o200k_base', label: 'o200k_base', models: 'GPT-4o · GPT-4.1 · o1/o3/o4 family' },
  { key: 'cl100k_base', label: 'cl100k_base', models: 'GPT-4 · GPT-3.5-turbo · text-embedding-3' },
];

interface EncApi {
  encode: (s: string) => number[];
  decode: (ids: number[]) => string;
  scanLimit: number;
}

const RAW: Record<EncodingName, { encode: (s: string) => number[]; decode: (ids: number[]) => string }> = {
  o200k_base: { encode: (s) => encO200k(s), decode: (ids) => decO200k(ids) },
  cl100k_base: { encode: (s) => encCl100k(s), decode: (ids) => decCl100k(ids) },
};

const API: Record<EncodingName, EncApi> = {
  o200k_base: {
    encode: (s) => encO200k(s),
    decode: (ids) => { flushDecoder(); return decO200k(ids) + flushDecoder(); },
    scanLimit: 200_000,
  },
  cl100k_base: {
    encode: (s) => encCl100k(s),
    decode: (ids) => { flushDecoder(); return decCl100k(ids) + flushDecoder(); },
    scanLimit: 100_256,
  },
};

/** Real token ids. This is ground truth. */
export function encodeIds(text: string, enc: EncodingName): number[] {
  if (text === '') return [];
  return API[enc].encode(text);
}

/** Real token count. This is ground truth. */
/* ---------------------------------------------------------------------------
 * CHUNK-ADDITIVE RECKONING  (LOGISTIKE, W15)
 *
 * tiktoken applies a regex pre-tokenizer BEFORE any BPE merge and merges never
 * cross a chunk.  Therefore |encode(s)| = Σ |encode(chunk)| EXACTLY.
 *
 * MEASURED (bench/w17-regex.ts, 43 documents spanning English, German,
 * Spanish, Turkish, Russian, Polish, Japanese, HTML, XML, SVG, JSX, LaTeX,
 * SQL, CSV, logs, markdown, code):
 *     o200k_base  with the o200k pattern  -> EXACT 43/43
 *     cl100k_base with the cl100k pattern -> EXACT 43/43
 *     o200k_base  with the cl100k pattern -> 40/43   (the encodings need
 *                                             DIFFERENT patterns)
 *
 * Chunks repeat 1.4x-5.5x inside a document and almost totally across
 * documents, so a global per-chunk cache amortises the BPE work across a whole
 * session.  MEASURED 1.8x-2.2x on whole-document counts (bench/w17-speed.ts).
 *
 * SAFETY: if the partition does not reconstruct the input byte for byte we
 * fall through to the real tokenizer, so this can never be a source of error —
 * only of speed.  `countTokensExact` is kept as the unaccelerated reference
 * and `verifyChunkAlgebra` asserts the two agree.
 * ------------------------------------------------------------------------- */

const PRETOK: Record<EncodingName, RegExp> = {
  o200k_base: /[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'(?:[sStT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD]))?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'(?:[sStT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD]))?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu,
  cl100k_base: /'(?:[sStT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu,
};

// X125 — ἘΠΙΨΉΦΙΣΙΣ. Hand the pre-tokenizer source and the counting entry point
// to the window re-pricer. It re-derives a sticky copy of the pattern from this
// one so the two can never disagree about where a chunk starts.
epipsephisisBind((enc) => PRETOK[enc].source, countTokens);

const CHUNK_CACHE = new Map<string, number>();
let chunkHits = 0, chunkMisses = 0, chunkFallbacks = 0;

/* ---------------------------------------------------------------------------
 * X77 — DIRECT-INDEX CHUNK LOOKUP.
 *
 * Measured (bench/x77/speed1.ts) on the ops lanes, which are where the stack spends
 * its wall clock:
 *
 *     ls-l-real   4 463 chunks: len1 2 320 (52%), len2 641 (14%), len3-4 828, len5+ 674
 *     ps-aux-real 2 875 chunks: len1 1 408 (49%), len2 677 (24%), len3-4 450, len5+ 340
 *     distinct chunks per lane: ~320-346
 *
 * So two thirds of all chunk lookups are for chunks of ONE OR TWO UTF-16 code units,
 * and they are looked up in a Map with only a few hundred entries — ~143 million
 * string hashes per lane (X75 profile: 25.5% of runtime in `countTokens`), virtually
 * all of them hits.
 *
 * A short chunk can be keyed by its code units directly, with no substring hashing:
 * one array index for length 1, one integer Map key for length 2. Both are consulted
 * BEFORE the string Map and hold the same values, so this can change timing only.
 *
 * EXACTNESS: these tables are only reachable when the cache key has no prefix, i.e.
 * `enc === 'o200k_base'` (cl100k_base keys are prefixed with \u0002 and take the
 * string path). Entries are written from the same computation that populates
 * CHUNK_CACHE, and `verifyChunkAlgebra` re-checks the result against the real
 * tokenizer. `OMEGA_NO_LUT=1` disables the whole fast path for A/B measurement.
 * ------------------------------------------------------------------------- */
const USE_LUT = (() => {
  try {
    return !(typeof process !== 'undefined' && process.env?.OMEGA_NO_LUT === '1');
  } catch { return true; }
})();
/** length-1 o200k chunk -> token count. -1 = absent. */
const LUT1 = new Int32Array(65536).fill(-1);
/** length-2 o200k chunk -> token count, keyed by (c0 << 16) | c1. */
const LUT2 = new Map<number, number>();

/* ---------------------------------------------------------------------------
 * SHORT-STRING MEMO  (X30)
 *
 * Measured on bench/holdout-work/kb-article.txt (bench/x30/prof3.ts, X30):
 * a single 3.4 KB encode made 2,240,610 countTokens calls, of which 2,190,308
 * (97.8%) were for strings shorter than 24 characters and therefore took the
 * `text.length < 24` early return that bypasses the chunk cache entirely.
 * Those short calls cost 14.8 s of a 28.8 s encode, i.e. 51% of the whole
 * encoder. Of the 2.19M short calls only 98,806 were DISTINCT strings, so the
 * short path is 95.5% redundant work.
 *
 * The memo is exact, not approximate: it is keyed by the full string (and the
 * encoding), so two different strings can never collide. It can therefore only
 * change timing, never a number. `verifyChunkAlgebra` and the byte-exact round
 * trip remain the authority on correctness.
 *
 * Bounded: the map is cleared if it exceeds SHORT_CACHE_MAX entries, so a
 * pathological input cannot grow it without limit.
 * ------------------------------------------------------------------------- */
/* X33: the short-string cache is now split PER ENCODING.
 *
 * The original key was `enc + '\\u0000' + text`, which allocates a fresh string
 * on every single call. At 2,384,798 short calls per prose-01 encode that is
 * 2.4 M allocations whose entire purpose is to distinguish two encodings, a
 * fact already known statically. Nesting one Map per encoding makes the key
 * just `text` and removes the allocation. */
const SHORT_CACHE = new Map<EncodingName, Map<string, number>>();
const SHORT_CACHE_MAX = 2_000_000;
let shortHits = 0, shortMisses = 0;

/* -------------------------------------------------------------------------
 * X33: the long-string memo.
 *
 * X30 found that 2,240,610 countTokens calls on a 3.4 KB prose encode were for
 * strings under 24 characters and fixed that with SHORT_CACHE. What it did not
 * measure is the OTHER side of the split. Measured on prose-01
 * (bench/x33/ct.ts, polytropos configs = 1):
 *
 *     short calls (< 24 chars)     2,384,798     distinct ~98k   (X30 fixed)
 *     long  calls (>= 24 chars)       65,364     distinct 3,312  <-- 94.9% redundant
 *     mean length of a long call      1,738 chars
 *     total chars pushed through the pretokenise regex   113,629,256
 *
 * The long calls are three orders of magnitude FEWER than the short ones and
 * therefore looked negligible in a call-count profile, but each one is ~1.7 KB,
 * so they dominate the actual work: 113 M characters through a regex on a
 * 3.4 KB input. And 94.9% of them are repeats of 3,312 distinct strings.
 *
 * So the memo here is keyed on the whole string. It is exact: the same string
 * and the same encoding always produce the same token count, so this can change
 * timing and never a number. It is bounded by both entries and retained key
 * characters; document-sized one-off candidates bypass the memo.
 *
 * The key is the string itself rather than `enc + '\\u0000' + text`, because
 * building that concatenation would allocate another ~1.7 KB on every call --
 * exactly the cost being removed.
 * ------------------------------------------------------------------------- */
const LONG_CACHE = new Map<EncodingName, Map<string, number>>();
// Entry count alone is not a memory bound: retaining 200,000 document-sized
// transformed strings can exhaust the Node heap during a large frontier sweep.
// Cache only useful, reasonably sized candidates, and cap retained key text per
// encoding. This changes timing only; cache hits remain keyed by the exact text.
const LONG_CACHE_MAX = 50_000;
/**
 * X75 — LONG-COUNT MEMO, RAISED AND MEASURED.
 *
 * The stack spends most of its wall clock re-counting the SAME candidate strings: every
 * codec arms a wire, counts it, arms another, counts it again, and the frontier counts
 * each surviving candidate once more on the way out. A gate run over 29 lanes took
 * 750 s, and a profile of that run is dominated by `countTokens` on strings longer than
 * 4 096 characters, which the existing cache deliberately skipped (`text.length <=
 * LONG_CACHE_MAX_TEXT_CHARS`). On the ops lanes the messages that matter are 5 000-9 000
 * characters, so the cache was empty exactly where the work is.
 *
 * Raising the limit is safe because the count is a PURE FUNCTION of (text, encoding):
 * the cache stores the returned integer, not a derivation, and the entry is only
 * consulted for an identical string. There is no dependence on locale, clock, or
 * environment, and `OMEGA_NO_COUNT_MEMO=1` restores the exact old behaviour for A/B.
 *
 * The retained-character budget already caps memory; this only changes which strings
 * are admissible. Measured in bench/x75/speed.ts: identical totals, and the gate clock
 * is reported per lane in the receipt so the claim is a measurement and not a hope.
 */
const LONG_CACHE_MAX_TEXT_CHARS_BASE = 4_096;
const LONG_CACHE_MAX_TEXT_CHARS = (() => {
  try {
    const raw = typeof process !== 'undefined' ? process.env?.OMEGA_COUNT_MEMO_CHARS : undefined;
    if (typeof process !== 'undefined' && process.env?.OMEGA_NO_COUNT_MEMO === '1') return 0;
    if (raw) { const n = Number(raw); if (Number.isFinite(n) && n >= 0) return n; }
  } catch { /* keep default */ }
  return 65_536;
})();
void LONG_CACHE_MAX_TEXT_CHARS_BASE;
/**
 * X88 — RETAINED-KEY BUDGET, RAISED AND MADE MEASURABLE.
 *
 * The count memo is exact and can only change timing, never a number. What bounds it is
 * this retained-character budget, and at 2 000 000 characters it binds exactly where the
 * stack works hardest: the candidate wires on the ops lanes are 5 000-11 000 characters,
 * so the budget admits ~200-400 entries, and the audit runs **249 arms** per lane. Every
 * arm produces at least one document-sized candidate, so on `apt-real` and `ls-l-real` the
 * budget is exhausted inside a single lane and the memo evicts the very strings the next
 * arm is about to re-count. `chunkCacheStats().longChars` pinned at the cap with
 * `longSize` in the low hundreds is the fingerprint, and bench/x88/memoab.ts measures it
 * rather than asserting it.
 *
 * Raising it is safe for the same reason raising LONG_CACHE_MAX_TEXT_CHARS was safe in
 * X75: the entry stores the returned integer for an identical (text, encoding) pair, so
 * there is no dependence on clock, locale, order or environment.
 *
 * **X88 MEASURED IT AND THE HYPOTHESIS IS FALSE, SO THE DEFAULT IS UNCHANGED.**
 * bench/x88/memoab.ts flips the budget INSIDE one process and alternates the order, which
 * is the only honest way to compare clocks (wall time drifts ~1.6x across sandbox
 * suspensions, so a run-C-versus-run-D comparison proves nothing). Over code-ts, json-pkg
 * and ls-real, warm round: 478ms at 2M against 528ms at 32M, 266 against 286, 115 against
 * 121 -- no gain, marginally worse, with F identical (981/681/433) and exact=true on every
 * phase. The slow phase in that A/B tracked FIRST-ENCODE-OF-A-NEW-LANE, not the budget.
 * A separate localisation (/tmp/cold.ts, reproduced in the receipt) shows `countTokens` is
 * not the bottleneck at all: 367ms once per process for the vocabulary load, then 1ms per
 * 6 000-character count, chunk-cache hit rate 78%. The remaining wall clock is the 249-arm
 * audit itself, whose first pass over a lane is ~40x a warm pass -- consistent with JIT
 * warm-up across 249 distinct code paths, which cannot be removed without removing arms.
 * So the budget stays at 2 000 000 rather than buying 16x the memory for nothing, and what
 * is kept is the hook: `setCountMemoBudget` lets an A/B flip the cap inside one process,
 * and `OMEGA_COUNT_MEMO_TOTAL_CHARS` / `OMEGA_NO_COUNT_MEMO=1` still override from outside.
 * Reporting a falsified speed hypothesis with its numbers is the deliverable here; shipping
 * it as a win would not be.
 */
function readMemoBudget(): number {
  try {
    if (typeof process !== 'undefined' && process.env?.OMEGA_NO_COUNT_MEMO === '1') return 0;
    const raw = typeof process !== 'undefined' ? process.env?.OMEGA_COUNT_MEMO_TOTAL_CHARS : undefined;
    if (raw) { const n = Number(raw); if (Number.isFinite(n) && n >= 0) return n; }
  } catch { /* keep default */ }
  return 2_000_000;
}
let LONG_CACHE_MAX_TOTAL_CHARS = readMemoBudget();
/** Benchmark hook: set the retained-key budget at runtime and report what it is. */
export function setCountMemoBudget(n: number): number {
  LONG_CACHE_MAX_TOTAL_CHARS = Number.isFinite(n) && n >= 0 ? n : 0;
  return LONG_CACHE_MAX_TOTAL_CHARS;
}
export function countMemoBudget(): number { return LONG_CACHE_MAX_TOTAL_CHARS; }
const LONG_CACHE_CHARS = new Map<EncodingName, number>();
let longHits = 0, longMisses = 0;

export function chunkCacheStats() {
  let longSize = 0, shortSize = 0, longChars = 0;
  for (const m of LONG_CACHE.values()) longSize += m.size;
  for (const m of SHORT_CACHE.values()) shortSize += m.size;
  for (const n of LONG_CACHE_CHARS.values()) longChars += n;
  return { size: CHUNK_CACHE.size, hits: chunkHits, misses: chunkMisses, fallbacks: chunkFallbacks,
           shortSize, shortHits, shortMisses,
           longSize, longChars, longHits, longMisses };
}
export function chunkCacheClear() {
  CHUNK_CACHE.clear(); LUT2.clear(); LUT1.fill(-1);
  chunkHits = 0; chunkMisses = 0; chunkFallbacks = 0;
  SHORT_CACHE.clear(); shortHits = 0; shortMisses = 0;
  LONG_CACHE.clear(); LONG_CACHE_CHARS.clear(); longHits = 0; longMisses = 0;
  TAIL_MEMO.clear(); tailHits = 0; tailMisses = 0;
  prolepsisReset();
}

/** the unaccelerated reference implementation */
/* ---------------------------------------------------------------------------
 * X121 — ΠΡΟΛΗΨΙΣ. The long-count path, factored out so that (a) the fold can
 * be RESUMED from an anchor mark and (b) the fold can emit marks while it runs.
 *
 * `sink`, when non-null, collects {pos, total, tail, tailTok} every `stride`
 * characters at a chunk boundary. The tail is tracked in O(1) per chunk: it is
 * the run of chunks from the last NON-whitespace chunk to the cursor (or from
 * chunk 0 if every chunk so far is whitespace), and BPE never merges across a
 * chunk boundary, so its count is the SUM of those chunks' counts — the same
 * quantity `tokenTail` computes, and the same one the X120 theorem was verified
 * against on 104 976 triples.
 * ------------------------------------------------------------------------- */
/* ---------------------------------------------------------------------------
 * X121 — ONE per-chunk count routine, shared by the fold, by `tokenTail` and by
 * the short-string path.
 *
 * Measured (bench/x121, node-help, `node --cpu-prof`): the fold's chunk loop and
 * `tokenTail`'s per-chunk loop together dominate the tokenizer, and `tokenTail`
 * was paying for every chunk with a `countTokens` call — i.e. a length test, a
 * `Map<string, number>` probe keyed by the chunk STRING, and only then the
 * count. 2 762 755 such calls per lane. The chunk count is a pure function of
 * the chunk, so all three callers can share X77's integer-keyed LUTs: one array
 * read for a 1-code-unit chunk, one integer Map probe for 2, and the string Map
 * only past that. Same value, same caches, no string hashing in the common case.
 * ------------------------------------------------------------------------- */
function chunkCountFast(c: string, enc: EncodingName, pfx: string): number {
  if (USE_LUT && pfx === '') {
    if (c.length === 1) {
      const k1 = c.charCodeAt(0);
      const v1 = LUT1[k1]!;
      if (v1 >= 0) { chunkHits++; return v1; }
      chunkMisses++;
      const t1 = (FAST_BPE ? fastCount(c) : null) ?? API[enc].encode(c).length;
      LUT1[k1] = t1;
      if (CHUNK_CACHE.size > 500000) { CHUNK_CACHE.clear(); LUT2.clear(); LUT1.fill(-1); }
      CHUNK_CACHE.set(c, t1);
      return t1;
    }
    if (c.length === 2) {
      const k2 = (c.charCodeAt(0) << 16) | c.charCodeAt(1);
      const v2 = LUT2.get(k2);
      if (v2 !== undefined) { chunkHits++; return v2; }
      chunkMisses++;
      const t2 = (FAST_BPE ? fastCount(c) : null) ?? API[enc].encode(c).length;
      LUT2.set(k2, t2);
      if (CHUNK_CACHE.size > 500000) { CHUNK_CACHE.clear(); LUT2.clear(); LUT1.fill(-1); }
      CHUNK_CACHE.set(c, t2);
      return t2;
    }
  }
  const k = pfx + c;
  const v = CHUNK_CACHE.get(k);
  if (v !== undefined) { chunkHits++; return v; }
  chunkMisses++;
  const t = (FAST_BPE && enc === 'o200k_base' ? fastCount(c) : null) ?? API[enc].encode(c).length;
  if (CHUNK_CACHE.size > 500000) CHUNK_CACHE.clear();
  CHUNK_CACHE.set(k, t);
  return t;
}

interface MarkSink { stride: number; next: number; out: ProlepsisMark[] }

/** Code points c with /^\s+$/u.test(String.fromCharCode(c)). Built LAZILY, on the
 *  first string that is actually recorded, so that a run with ΠΡΟΛΗΨΙΣ off pays
 *  nothing for it. It exists so the hot fold can decide "is this chunk
 *  whitespace" with one array read instead of a regex call, while staying
 *  BIT-IDENTICAL to `tokenTail`'s WHITESPACE_ONLY test. */
let WS_CP: Uint8Array | null = null;
function wsTable(): Uint8Array {
  if (WS_CP !== null) return WS_CP;
  const t = new Uint8Array(0x10000);
  for (let i = 0; i < 0x10000; i++) {
    if (/^\s+$/u.test(String.fromCharCode(i))) t[i] = 1;
  }
  WS_CP = t;
  return t;
}

export function pretokChunks(text: string, enc: EncodingName): string[] | null {
  const re = PRETOK[enc];
  re.lastIndex = 0;
  const cs = text.match(re);
  if (cs === null || cs.length === 0) return null;
  let covered = 0;
  for (let i = 0; i < cs.length; i++) covered += cs[i]!.length;
  if (covered !== text.length) return null;
  return cs;
}

function countLongRaw(text: string, enc: EncodingName, sink: MarkSink | null): number | null {
  const re = PRETOK[enc];
  re.lastIndex = 0;
  const cs = text.match(re);
  if (cs === null) { chunkFallbacks++; return null; }
  const track = sink !== null;
  const wsCp = track ? wsTable() : null;
  const pfx = enc === 'cl100k_base' ? '\u0002' : '';
  let covered = 0;
  let n = 0;
  let cpos = 0;
  let tStart = 0, tTok = 0, seenSolid = false;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i]!;
    covered += c.length;
    const v = chunkCountFast(c, enc, pfx);
    n += v;
    if (track) {
      cpos += c.length;
      // A whitespace-only chunk does not start a new tail; it extends the current
      // one. The test is exactly `tokenTail`'s WHITESPACE_ONLY, but it is reached
      // only when BOTH the first and the last code unit are whitespace: that
      // kills " word" (the single most common chunk shape) with two array reads
      // instead of a regex call, which matters because the first version of this
      // loop put a regex in front of ~40 % of all chunks and paid for it.
      const c0 = c.charCodeAt(0);
      const cz = c.charCodeAt(c.length - 1);
      const ws = wsCp![c0] === 1 && wsCp![cz] === 1 && WHITESPACE_ONLY.test(c);
      if (!ws) { tStart = i; tTok = v; seenSolid = true; }
      else { tTok += v; if (!seenSolid) tStart = 0; }
      if (cpos >= sink!.next) {
        let tail = '';
        for (let j = tStart; j <= i; j++) tail += cs[j]!;
        if (tail.length <= 64) sink!.out.push({ pos: cpos, total: n, tail, tailTok: tTok });
        sink!.next = cpos + sink!.stride;
      }
    }
  }
  if (covered !== text.length) { chunkFallbacks++; return null; }
  return n;
}

export function countTokensExact(text: string, enc: EncodingName): number {
  if (text === '') return 0;
  return API[enc].encode(text).length;
}

export function countTokens(text: string, enc: EncodingName): number {
  if (text === '') return 0;
  // very short strings are not worth the regex
  if (text.length < 24) {
    // X121: 1- and 2-code-unit strings are answered from X77's integer-keyed
    // LUTs, which is the same value the short cache would return (both are
    // `fastCount(chunk)`), reached without hashing the string.
    if (USE_LUT && enc === 'o200k_base' && text.length <= 2) return chunkCountFast(text, enc, '');
    let sc = SHORT_CACHE.get(enc);
    if (sc === undefined) { sc = new Map<string, number>(); SHORT_CACHE.set(enc, sc); }
    const v = sc.get(text);
    if (v !== undefined) { shortHits++; return v; }
    shortMisses++;
    const t = (FAST_BPE && enc === 'o200k_base' ? fastCount(text) : null) ?? countTokensExact(text, enc);
    if (sc.size >= SHORT_CACHE_MAX) sc.clear();
    sc.set(text, t);
    return t;
  }
  let lc = LONG_CACHE.get(enc);
  if (lc === undefined) { lc = new Map<string, number>(); LONG_CACHE.set(enc, lc); }
  const cacheable = text.length <= LONG_CACHE_MAX_TEXT_CHARS;
  const memo = cacheable ? lc.get(text) : undefined;
  if (memo !== undefined) { longHits++; return memo; }
  longMisses++;

  const store = (v: number): number => {
    if (!cacheable) return v;
    let retainedChars = LONG_CACHE_CHARS.get(enc) ?? 0;
    if (lc.size >= LONG_CACHE_MAX || retainedChars + text.length > LONG_CACHE_MAX_TOTAL_CHARS) {
      lc.clear();
      retainedChars = 0;
    }
    lc.set(text, v);
    LONG_CACHE_CHARS.set(enc, retainedChars + text.length);
    return v;
  };

  // X125 — ἘΠΙΨΉΦΙΣΙΣ. Before folding the whole string, see whether it differs
  // from a recently counted one only inside a bounded window. Exact (window
  // re-price theorem), self-checking, and falls back to the fold below whenever
  // it cannot prove the cut. Records the result in the long memo like any other
  // count, so a repeated query still costs one map lookup.
  const ep = cacheable ? epipsephisisTry(text, enc) : null;
  if (ep !== null) return store(ep);

  // X121 — ΠΡΟΛΗΨΙΣ. Resume the fold from the longest counted prefix instead of
  // re-folding the whole string. Exact (X120's theorem), and the remainder is
  // priced by the same raw path, so no approximation enters here. When ΠΡΟΛΗΨΙΣ
  // is off, `sink` stays null and the fold below is the X120 fold unchanged —
  // the mark bookkeeping is not merely unused, it is not compiled into the loop.
  const pro = cacheable && !prolepsisDisabled();
  if (pro) {
    const mk = prolepsisLookup(text, enc);
    if (mk !== null) {
      const resumed = countLongRaw(mk.tail + text.slice(mk.pos), enc, null);
      if (resumed !== null) {
        const v = store(mk.total - mk.tailTok + resumed);
        epipsephisisRecord(text, enc, v);
        return v;
      }
    }
    const sink: MarkSink = { stride: prolepsisStride(), next: prolepsisStride(), out: [] };
    const n = countLongRaw(text, enc, sink);
    if (n === null) return countTokensExact(text, enc);
    prolepsisRecord(text, enc, sink.out);
    const v = store(n);
    epipsephisisRecord(text, enc, v);
    return v;
  }
  const n0 = countLongRaw(text, enc, null);
  if (n0 === null) return countTokensExact(text, enc);
  const v0 = store(n0);
  epipsephisisRecord(text, enc, v0);
  return v0;
}

/* ---------------------------------------------------------------------------
 * X120 — LAST-CHUNK TAIL INFO, and the exact Markov state of a BPE marginal.
 *
 * THEOREM (corrected by its own falsification test). Pre-tokenization is a
 * left-to-right scan, so appending text cannot change any chunk that is
 * finished before the appended part begins — with ONE exception, and the
 * exception was found by running the identity rather than by reading it:
 *
 *     s = "a\na\na\n ", p = "\n"      chunks(s) = [... "a", "\n", " "]
 *     chunks(s+p) = [... "a", "\n \n"]   ← TWO chunks merged, not one
 *
 * `\s*[\r\n]+`, `\s+(?!\S)` and `\s+` are greedy over a whole whitespace run
 * and one of them has a lookahead, so a trailing whitespace run can be
 * re-partitioned AND merged with the whitespace chunk before it. The first
 * version of this function returned only the final chunk and the algebra probe
 * failed 45 of 104 976 cases, all of them whitespace tails.
 *
 * THE CORRECT STATE. Let `k` be the start of the last chunk of s that is NOT
 * entirely whitespace (0 if every chunk is whitespace). Every chunk before k is
 * decided by input that lies entirely inside s and is followed by unchanged
 * non-whitespace text, so it is identical in s and s+p. Define tail(s) = s[k..].
 * Then for every p
 *
 *     tokens(s + p) = tokens(s) - tokens(tail(s)) + tokens(tail(s) + p)
 *
 * exactly, and the marginal cost of emitting p depends on s ONLY through
 * tail(s). That suffix — not a fixed-width character window — is the exact
 * state of the cost process. A 24-character window approximates it; this is it.
 *
 * This function returns, for one string, its total token count, that suffix,
 * and the suffix's token count: one regex pass, one memo entry. The ΒΕΛΤΙΣΤΟΣ
 * DP prices an edge with a single lookup on `tail + piece`, typically 2-14
 * characters, instead of a 25-44-character context query. `count-stats.json`
 * measured 285 054 distinct long queries on one lane; the tail-keyed population
 * is far smaller because many contexts share a final chunk.
 *
 * Returns null when the regex does not cover the string (the caller must then
 * refuse, not approximate). `chunkFallbacks` measured 0 on the canonical lanes.
 * Executed evidence: `bench/x120/prefix-verify.ts` checks the identity against
 * the unaccelerated tokenizer on 104 976 adversarial triples.
 * ------------------------------------------------------------------------- */
export interface TailInfo { tot: number; tail: string; tailTok: number }
const TAIL_MEMO = new Map<string, TailInfo>();
const WHITESPACE_ONLY = /^\s+$/u;
const TAIL_MEMO_MAX = 200_000;
let tailHits = 0, tailMisses = 0;
export function tokenTail(text: string, enc: EncodingName): TailInfo | null {
  if (text === '') return { tot: 0, tail: '', tailTok: 0 };
  const key = enc === 'cl100k_base' ? '\u0002' + text : text;
  const hit = TAIL_MEMO.get(key);
  if (hit !== undefined) { tailHits++; return hit; }
  tailMisses++;
  const re = PRETOK[enc];
  re.lastIndex = 0;
  const cs = text.match(re);
  if (cs === null || cs.length === 0) return null;
  let covered = 0;
  for (let i = 0; i < cs.length; i++) covered += cs[i]!.length;
  if (covered !== text.length) return null;
  const toks: number[] = new Array(cs.length);
  let tot = 0;
  const pfx = enc === 'cl100k_base' ? '\u0002' : '';
  for (let i = 0; i < cs.length; i++) {
    const v = chunkCountFast(cs[i]!, enc, pfx);
    toks[i] = v; tot += v;
  }
  // walk back over entirely-whitespace chunks, then include one more
  let k = cs.length - 1;
  while (k >= 0 && WHITESPACE_ONLY.test(cs[k]!)) k--;
  if (k < 0) k = 0;
  let tail = '', tailTok = 0;
  for (let i = k; i < cs.length; i++) { tail += cs[i]!; tailTok += toks[i]!; }
  const info: TailInfo = { tot, tail, tailTok };
  if (TAIL_MEMO.size >= TAIL_MEMO_MAX) TAIL_MEMO.clear();
  TAIL_MEMO.set(key, info);
  return info;
}
export function tailMemoStats() { return { size: TAIL_MEMO.size, hits: tailHits, misses: tailMisses }; }
export function tailMemoClear(): void { TAIL_MEMO.clear(); tailHits = 0; tailMisses = 0; }

/** assert the algebra rather than trust it */
/**
 * X126 — the pre-token regex source, so a codec can re-chunk a WINDOW of a
 * string instead of re-scanning all of it.  `countTokens` prices a string by
 * splitting it with this regex and merging each piece independently, so the
 * split is the only global step; everything after it is per-chunk and memoised.
 * Exposed read-only: the source, not the RegExp object, so no caller can mutate
 * `lastIndex` on the shared instance (X125 hit exactly that bug when esbuild
 * produced two copies of this module in one bundle).
 */
export function pretokSource(enc: EncodingName): string { return PRETOK[enc].source; }

export function verifyChunkAlgebra(text: string, enc: EncodingName): boolean {
  return countTokens(text, enc) === countTokensExact(text, enc);
}

export function decodeIds(ids: number[], enc: EncodingName): string {
  return API[enc].decode(ids);
}

/** Per-token strings, for hand-trace tables. */
export function tokenStrings(text: string, enc: EncodingName): { id: number; s: string }[] {
  const ids = encodeIds(text, enc);
  const out: { id: number; s: string }[] = [];
  flushDecoder();
  for (const id of ids) {
    let s: string;
    try {
      s = RAW[enc].decode([id]);   // stream kept open across this text's tokens: a 2-token character lands on its 2nd token
    } catch {
      s = '\uFFFD';
    }
    out.push({ id, s });
  }
  const tail = flushDecoder();   // an incomplete sequence at the very end (never in valid text) stays visible
  if (tail && out.length) out[out.length - 1].s += tail;
  return out;
}

/* ---------------------------------------------------------------------------
 * Atom alphabet
 * ------------------------------------------------------------------------- */

export interface AtomAlphabet {
  encoding: EncodingName;
  /** Selected atoms, index === payload digit value. */
  atoms: string[];
  /** atom string -> digit value */
  index: Map<string, number>;
  /** log2(atoms.length); atoms.length is always a power of two */
  bits: number;
  /** how many candidates passed the single-token + shape verification */
  candidates: number;
  /** how many vocabulary ids were scanned */
  scanned: number;
  /** deterministic fingerprint of the selected alphabet */
  fingerprint: string;
  /** mean characters per atom (human-readability / char density) */
  meanChars: number;
  minChars: number;
  maxChars: number;
  /** empirical proof: N atoms concatenated encode to exactly N tokens */
  proof: { sample: number; tokens: number; exact: boolean };
  buildMs: number;
}

const ATOM_SHAPE = /^ [A-Za-z]{1,24}$/;
const CACHE = new Map<EncodingName, AtomAlphabet>();

function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * Scan the live vocabulary, keep every token that is
 *   (a) shaped " " + letters, and
 *   (b) a verified fixed point: encode(decode([id])) === [id],
 * then keep ALL verified single-token candidates sorted longest-first.
 *
 * Preferring the longest words is the user-specified design axis: it maximises
 * characters carried per token, which makes the wire look like (nonsensical)
 * natural language and keeps every atom a maximal merge, i.e. the least likely
 * shape to interact with neighbouring text. Keeping all valid atoms (up to 65,536)
 * allows mixed-radix Base-M packing to capture log2(M) bits per token with zero
 * power-of-2 truncation waste.
 */
export function buildAtomAlphabet(enc: EncodingName): AtomAlphabet {
  const cached = CACHE.get(enc);
  if (cached) return cached;

  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const api = API[enc];
  const cand: { id: number; s: string }[] = [];
  let scanned = 0;
  let misses = 0;

  for (let id = 0; id < api.scanLimit; id++) {
    let s: string;
    try {
      s = api.decode([id]);
    } catch {
      misses++;
      if (misses > 4096 && cand.length > 0) break;
      continue;
    }
    scanned++;
    if (s.length < 2 || s.length > 25) continue;
    if (!ATOM_SHAPE.test(s)) continue;
    let ids: number[];
    try {
      ids = api.encode(s);
    } catch {
      continue;
    }
    if (ids.length !== 1 || ids[0] !== id) continue;
    cand.push({ id, s });
  }

  cand.sort((a, b) => b.s.length - a.s.length || a.id - b.id);

  const maxAtoms = Math.min(65536, cand.length);
  const atoms = cand.slice(0, maxAtoms).map((c) => c.s);
  const bits = Number(Math.log2(Math.max(2, atoms.length)).toFixed(4));

  const index = new Map<string, number>();
  for (let i = 0; i < atoms.length; i++) index.set(atoms[i], i);

  let total = 0;
  let minChars = Infinity;
  let maxChars = 0;
  for (const a of atoms) {
    total += a.length;
    if (a.length < minChars) minChars = a.length;
    if (a.length > maxChars) maxChars = a.length;
  }

  // Empirical proof of the invariance theorem on a deterministic spread sample.
  const sampleN = Math.min(512, atoms.length);
  let probe = '';
  for (let i = 0; i < sampleN; i++) {
    probe += atoms[Math.floor((i * atoms.length) / sampleN)];
  }
  let probeTokens = -1;
  try {
    probeTokens = api.encode(probe).length;
  } catch {
    probeTokens = -1;
  }

  const alpha: AtomAlphabet = {
    encoding: enc,
    atoms,
    index,
    bits,
    candidates: cand.length,
    scanned,
    fingerprint: fnv1a(`${enc}|${atoms.length}|${atoms[0]}|${atoms[atoms.length - 1]}|${total}`),
    meanChars: atoms.length ? total / atoms.length : 0,
    minChars: Number.isFinite(minChars) ? minChars : 0,
    maxChars,
    proof: { sample: sampleN, tokens: probeTokens, exact: probeTokens === sampleN },
    buildMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0,
  };
  CACHE.set(enc, alpha);
  return alpha;
}

export function isAlphabetReady(enc: EncodingName): boolean {
  return CACHE.has(enc);
}
