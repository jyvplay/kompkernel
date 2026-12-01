# bench/x209 — KRITERION receipts and probe artifacts (X209)

**Environment.** All receipts below were produced in the frozen receipts environment
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`
on a shared 2-CPU box. Wall-clock ms per lane are recorded but are never used as a gate.
No LLM was called anywhere in this directory.

## The shipped artifact

- Source: `src/lib/omega/kriterion.ts` — KRITERION (registered, `family/fidelity: exact`).
  PTYCHION (X208) dispatch with the canonical TAGSTACK frontier parent and the
  HYLE/BRACHYS fold plan computed ONCE per source and threaded through every arm
  (declared wiring, byte-identical by construction), plus anchored one-shot
  frame-floor aliases (F-arms: F1 euro head, F2A/F2B KLIMAX_AP head, F3A/F3B
  KLIMAX_AP tail) held only when the complete message strictly measures smaller
  AND re-decodes through this module's own dispatch; otherwise reverted to the
  base. Registry key `kriterion`.
- Receipts: `bench/x209/receipts/kriterion-all-29.jsonl` — produced from the current source;
  the run completed in ~798 s wall on this box (the X208 frozen-env run took ~1 776 s).
  Wall-clock is context only — the gate is exactness. Per-lane `arm`,
  `karms`, tokens for X209/X208/frontier, `exact`, `roundtrip` (expected
  `"refuses"` on the five parent-passthrough lanes, where the dispatch is
  designed to refuse), `ms`. The verifier (`verify.ts`) checks every lane
  against the committed X200/X208 receipts and fails loudly on any regression
  vs X208, any inexact decode, or any unexpected refusal.
- `speed.ts` — the threading A/B (two separate processes per lane; identical bytes both modes): `OMEGA_KRITERION_SERIAL=1` reproduces the
  X208 wiring exactly; unset uses the X209 wiring. Same bytes either way
  (asserted by equal token counts); wall-clock deltas recorded in
  `receipts/speed-ab-2026-11-30.jsonl.txt`:

  | lane | serial ms | threaded ms |
  |---|---|---|
  | bench/holdout-x42b/vmstat.txt | 4219 | 2878 |
  | bench/holdout-work/unified-diff.patch | 5723 | 3199 |
  | bench/holdout-x41/du-real.txt | 7816 | 4398 |
  | bench/holdout-x40/prices.csv | 14848 | 8948 |
  | bench/holdout-x40/metrics.tsv | 21239 | 11492 |

## Independent reader

- `bench/x209/reader5.ts` — from-spec reader (imports only the CHIRON tape
  decoder, the declared parent). Part A implements the F-arm restore from the
  printed spec; Part B decodes the HYLE fold bands from the printed contract
  grammar. Reproduces `prices.csv`, `psql-output.txt` and `markdown-table.md`
  **byte-exactly**. The `kubectl-get-pods.txt` fold lane carries an `A` (align)
  directive that is outside this reader's scope; it is verified only by the
  repo's in-process gates (the same scope limit reader4 recorded for X208).
  Euro/TAGSTACK frame wires are restored by Part A and then REFUSED (never
  decoded from the parent grammar in this file; the header states why).
- `emit.ts` — emitter used to materialise a message for the reader (not part
  of the reader; uses the codec under test).

## Measured, rejected (negative space)

- F4 `Before ¶ k=v expand print only\n` head floor — measured parity; rejected.
- HYLE fold-body re-compression — `daedalusEncode`/`chironEncode` on the
  AUSTEROS fold body: 14 tokens at budgetMs 500/2000/8000 (budget-independent);
  closed.
- Unpunctuated HYLE fold-clause floor (`… print only`) — −1 tok standalone,
  but the incumbent reader does not read the unpunctuated clause; admitting it
  breaks byte-exact round-trip; unshipped.
- AUSTEROS judged as a codec on the table lanes — loses to shipped PTYCHION
  on all four (107/207/162/263 vs 104/203/159/252); closed.
- Fold-clause / `gen cols 0` / dpkg-l `ii` col0 fold — too small for the
  reader gate; not shipped.
