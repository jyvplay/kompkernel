# X208 — PTYCHION brief

Short engineering record for the X208 deliverable. Every claim below is either
backed by a file under `bench/x208/`, a committed receipt from X200/X204/X207
(re-checked where noted), or explicitly marked not done. No figure is rounded
to look tidy. This file supersedes nothing; it is the record companion to
docs/codecs.md §X208 and docs/codec-abbreviations.md §X208.

**Runtime honesty.** Encode/decode/verify ran on a shared 2-CPU Linux box with
node 22 (via npx), `tsc --noEmit`, esbuild, `npm run build` (vite, exit 0),
git/gh. Wall-clock timings are noise on this box and are used only as A/B
context, never as gates. **No LLM was called in the encode, decode or verify
path**; no model proofread any message; the only external lookups this turn
were web searches of published reports (see docs/codecs.md §RH-2026), which
inform nothing here.

## What shipped

- `src/lib/omega/ptychion.ts` — registered codec, key `ptychion`. An
  AUSTEROS-lineage HYLE table-fold arm whose per-slot phrase pool is extended
  with X208's measured candidate phrasings (each admitted only by the
  complete-message tokenizer gate that governs the incumbent pool), composed in
  an ELACHISTOS-shaped zero-selector mux with the PROLOGOS and AUSTEROS
  messages over the canonical TAGSTACK frontier floor. **No selector byte, no
  arm legend, no bay.** The arm rides the result object. Dispatch is exclusive
  and fail-closed (`ptychionDecode`: AKRIBOS with byte-identical passthrough
  treated as non-engagement; BRACHYS fold reader; both engage and agree → that
  decode; both disagree or neither engages → throw). The shipped message is
  re-decoded through the module's own dispatch; any disagreement fail-closes to
  the PROLOGOS result with a note. Mechanism class inherited (X71/X197/X204);
  not a new grammar, not new search machinery.
- Receipts: `bench/x208/receipts/ptychion-all-29.jsonl` (29 lanes, byte-exact
  required), produced by `bench/x208/verify.ts` from the current source (post
  date-candidate removal). `bench/x208/reader4.ts` — a from-spec reader written
  from the candidate contract texts reproducing the prices.csv / psql-output.txt
  / markdown-table.md fold wires **byte-exactly**; one reader, in-sandbox, not
  an LLM and not a general decoder (kubectl-get-pods is verified only by the
  repo's in-process gates).

## What did not ship

- The `date` pool candidate — removed at review, never exercised in context.
- The `before-head → euro-floor` alias extension — measured −2 tokens on one
  lane, below the ten-token bar, unshipped.
- The inline-legend dictionary arm (PINACOTHEKE), the in-pool slot re-pricing
  (TAXIARCHIS, zero gain), and the cheap-pool tape remap (CHEAPOWL, strictly
  worse on every probed lane) — all measured and rejected; recorded in
  docs/codecs.md §X208 as negative space.
- The `verbatim` and `cycle` pool candidates — measured in context and
  rejected by the gate; kept in the pool so the receipts show the gate working.
- The `baseTape` candidate — clause-level measurement only (−20 tokens); no
  c-band lane exists in the canonical corpus; admitted labeled **unexercised**.
- No wiring into the default TAGSTACK chain (`tagstack.ts` untouched by this
  branch). No cl100k/Qwen recount. No general prose/ops win — the index of the
  repo's standing predicate remains unmet, and prose is byte-identical to X197.

## Environment and receipts

Receipts environment (identical to X200/X204/X207):
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`.
A fresh re-verification of the reference counts ran this turn
(`bench/x208/frontiercheck.ts` → `bench/x208/receipts/frontier-check.jsonl`):
29/29 fresh frontier tokens equal the X200 receipts; 29/29 fresh PROLOGOS
totals equal the X204 receipts (11 962 / 11 783); zero mismatch. That is what
the "frozen environment" wording in earlier docs now rests on.

The memo A/B (`bench/x208/memoab.ts`; default environment, prices.csv): first
encode 13 651 ms, second (unchanged file) 82 ms, byte-identical output, same
arm, same 104 tokens. That is the X74 document memo doing its documented job —
not a cold-input speed claim and not new speed work. PTYCHION costs one extra
fold pass vs ELACHISTOS; no speed gain is claimed anywhere.

## Verification, in order of strength

1. 29-lane audit from the current source, `decoded === source` **and**
   `ptychionDecode(message) === source` per lane, fail-closed on any anomaly
   (`bench/x208/verify.ts`; combined receipts in
   `bench/x208/receipts/ptychion-all-29.jsonl`).
2. From-spec reader4 byte-exact on the three fold lanes listed above.
3. Belt-and-braces dispatch re-decode of every shipped message (universal).
4. Fresh re-verification of the X200/X204 reference frontiers (zero mismatch).
5. `npx tsc --noEmit` clean; `npm run build` green.

Audit repair note: a first 2026-12-01 audit attempt aborted inside the verifier
(it re-dispatched every shipped wire; the dispatch is designed to refuse the
parent passthrough of the five identity lanes). That run was discarded; the
verifier now records the expected refusal as `roundtrip:"refuses"` and fails
loudly on any other refusal; the committed receipts
(`bench/x208/receipts/ptychion-all-29.jsonl`) come from the re-run, 29 lanes,
failures = 0, both shards exit 0 — corpus 11 718 (−65 vs PROLOGOS).

Honest gap: no external model review exists or is claimed; no LLM-readability
claim beyond the from-spec reader and the X71 record.

## Stopping rules

One new codec shipped, three candidate families rejected by measurement, the
date candidate removed, the before-head alias left unshipped, and the 29-lane
audit run from the current source to clean exit (both shards, failures = 0;
combined receipts at `bench/x208/receipts/ptychion-all-29.jsonl`). The standing
predicates (general prose/ops win; TAGSTACK wiring) remain unmet by design —
both would require a full 29-lane audit of any change to the default chain,
which this turn did not attempt.
