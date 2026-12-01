# X209 — KRITERION brief

Short engineering record for the X209 deliverable. Every claim below is either
backed by a file under `bench/x209/`, a committed receipt from
X200/X204/X208 (re-checked where noted), or explicitly marked not done. No
figure is rounded to look tidy. This file supersedes nothing; it is the record
companion to `docs/codecs.md` §X209 and `docs/codec-abbreviations.md` §X209.

**Runtime honesty.** Encode/decode/verify ran on a shared 2-CPU Linux box with
node 22 (via npx), `tsc --noEmit`, esbuild, `npm run build` (vite, exit 0),
git/gh. Wall-clock timings are noise on this box and are used only as A/B
context, never as gates. **No LLM was called in the encode, decode or verify
path**; no model proofread any message; no web lookup informed anything in this
turn's source (the previously-collected web research record is not reused as
evidence of anything here).

## What shipped

- `src/lib/omega/kriterion.ts` — registered exact codec, key `kriterion`
  (registry label "κ KRITERION (X209: the criterion …)"). It is **the X208
  PTYCHION dispatch with the canonical frontier parent AND the HYLE/BRACHYS fold
  plan computed once per source and threaded through every arm** (the pre-X209
  dispatch paid for two of each under the receipts environment,
  `OMEGA_NO_MEMO=1`), **plus a small fixed set of anchored, one-shot,
  frame-floor aliases (the F-arms)** on the euro/KLIMAX_AP frames:
  - F1 `k=v expand print only.\n` → `k=v expand print only.` (−1 tok o200k;
    the trailing newline is not load-bearing — the wire begins with `§` or the
    frame token), applied only at the message prefix;
  - F2A/F2B `⁺ = number above + change from 2 above.\n` →
    `⁺ = number above + change from 2 above.` (−1) /
    `⁺ = number above + change 2 above.` (−2); `change` carries the
    preposition implicitly; no clause word is dropped; prefix-anchored, at most
    one of F1/F2A/F2B;
  - F3A/F3B `\nk=v expand print only.` (suffix) → `\nk=v expand print only`
    (−1, period dropped) / `k=v expand print only` (−1..−2, newline and period
    dropped); suffix-anchored.
  - F4 (`Before ¶ …` head) was **measured at parity and rejected**, never
    shipped.
  Each F-arm is evaluated independently on the base message, kept only when
  the **complete message strictly measures below the incumbent**, at most one
  prefix and one suffix arm may be active, the composed message is re-measured
  as a whole (a boundary interaction reverts the composition wholesale), and
  the composed message must re-decode through this module's own dispatch to
  the exact source or the base ships unchanged. **The wire body, the arm set,
  the X208 candidate pool and the fail-closed dispatch are exactly PTYCHION.**
- Declared wiring only: `prologosEncode`/`austereEncode`/`ptychionFoldEncode`
  accept an optional precomputed `sharedFrontier`/`sharedPlan`
  (`TagstackResult` / `{ plan, why }`). Passing them replaces the identical
  computation done once by the caller; emitted bytes are identical to the
  default path by construction. Absent the option the behavior is byte-identical
  to X208/X204/X71. `OMEGA_KRITERION_SERIAL=1` restores the unthreaded path
  exactly (for `bench/x209/speed.ts` only); it decides nothing but which of
  two byte-identical code paths computes the parent.
- Receipts: `bench/x209/receipts/kriterion-all-29.jsonl` (29 lanes,
  byte-exact required, produced by `bench/x209/verify.ts` from the current
  source in the frozen receipts environment; the run completed in ~798 s wall —
  context only, not a gate). `bench/x209/reader5.ts` — a
  from-spec reader implementing Part A (F-arm restore from the printed spec)
  and Part B (HYLE band-b/c fold decode from the printed contract grammar);
  reproduces `prices.csv`, `psql-output.txt` and `markdown-table.md`
  **byte-exactly**. The `kubectl-get-pods.txt` fold lane carries an `A`
  (align) directive outside reader5's scope (the same limit reader4 recorded
  for X208) and is verified only by the repo's in-process gates; euro/TAGSTACK
  frame wires are restored and then refused (never guessed) with the reason
  printed.

## What did not ship

- **No new mechanism class.** The F-arms are a frame-floor tidy of the
  inherited X197/X204 euro and X208 AP frames; the dispatch, fold and pool are
  X208's. This is not a new grammar, search, or compression primitive.
- **HYLE fold body**: `daedalusEncode`/`chironEncode` on the AUSTEROS fold
  body measure 14 tokens at budgets 500/2000/8000 ms — uncompressible;
  reactivating HYLE fold-time economics as an X209 lever is closed.
- **AUSTEROS as the shipped codec** on the table lanes: measured 107/207/162/263
  vs shipped ptychion 104/203/159/252 — loses everywhere; closed.
- **Longer HYLE folds** (`gen cols 0`, dpkg-l col0 `ii` constant): too small
  for the reader gate (`cost + 3 >= base`); not shipped.
- **Fold clause floor** (`h = lines kept above r=0. print only.` →
  `…print only`): −1 tok standalone is real but the incumbent HYLE reader does
  not read the unpunctuated clause; admitting it would break byte-exact
  round-trip for no gain; unshipped.
- **Before-head floor (F4)** — measured parity; rejected.
- No wiring into the default TAGSTACK chain (`tagstack.ts` untouched by this
  branch). No cl100k/Qwen recount. No general prose/ops win — prose is
  byte-identical to X208.

## Environment and receipts

Frozen receipts environment (identical to X200/X204/X208):
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`.
The X74 in-process memo is disabled there for A/B purity; it is a documented
exact cache, not part of the codec.

Speed A/B (`bench/x209/speed.ts`; frozen env; two separate processes per lane):

| lane | serial (X208 wiring, ms) | threaded (X209, ms) | Δ |
|---|---|---|---|
| vmstat.txt | 4 219 | 2 878 | −32 % |
| unified-diff.patch | 5 723 | 3 199 | −44 % |
| du-real.txt | 7 816 | 4 398 | −44 % |
| prices.csv | 14 848 | 8 948 | −40 % |
| metrics.tsv | 21 239 | 11 492 | −46 % |

Bytes are identical between the two modes (same 139/406/261/104/158 o200k
token counts, same arms, same karms, round-trip true both modes). This is the
threading paying for itself — the pre-X209 dispatch computed the canonical
frontier parent and the HYLE/BRACHYS plan twice per encode under the receipts
environment; X209 threads both. Not claimed: any change outside the receipts
environment (in the default environment the X74 memo already collapses the
second pass; byte output is identical there too).

## Verification, in order of strength

1. 29-lane audit from the current source: `decoded === source` **and**
   `kriterionDecode(message) === source` per lane, fail-closed on any anomaly
   (`bench/x209/verify.ts`; receipts in
   `bench/x209/receipts/kriterion-all-29.jsonl`).
2. From-spec `reader5`: Part B reproduces prices.csv, psql-output.txt and
   markdown-table.md byte-exactly (kubectl-get-pods: A/align directive out of
   scope, the reader4 limit; verified by in-process gates); Part A restores
   the F-armed frames from the printed spec (receipt output recorded in
   `bench/x209/README.md`).
3. Belt-and-braces dispatch re-decode of every shipped message (universal).
4. `npx tsc --noEmit` clean; `npm run build` green.

Honest gaps: no external model review exists or is claimed; no LLM-readability
claim beyond the from-spec reader and the X71 record. The euro/TAGSTACK frame
grammar itself is inherited and is NOT re-implemented by reader5 (stated in
its header); the X209-specific surface (the F-arms) is implemented by reader5
from the printed spec. Prose, code and AP lanes pay what the incumbent pays
(minus the F-arm floors); nothing about HYLE, CHIRON, TAGSTACK, or the X208
pool changed.

## Stopping rules

One new codec shipped, three candidate families measured and rejected
(before-head parity, fold-clause floor, HYLE fold-body re-compression), the
F3B/newline-ending-body ambiguity handled fail-closed by the encode-side
round-trip gate and by the restore preference for the F3A reading, and the
29-lane audit run from the current source. The standing predicates (general
prose/ops win; TAGSTACK wiring) remain unmet by design — both would require a
full 29-lane audit of any change to the default chain, which this turn did
not attempt. corpus: **11 694** KRITERION vs 11 718 (X208/PTYCHION) vs 11 783
(PROLOGOS) vs 11 962 (X200 frontier receipts); −24 vs X208, zero regressions
vs X208 anywhere; 19 lanes improve (17 euro F1 + metrics.tsv AP F2B+F3A +
tbl/df-h.txt AP F2B+F3B), 10 lanes are byte-identical to X208.
