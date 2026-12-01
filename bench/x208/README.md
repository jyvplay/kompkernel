# bench/x208 — PTYCHION receipts and probe artifacts (X208)

**Environment.** All receipts below were produced in the frozen receipts environment
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`
on a shared 2-CPU box. Wall-clock ms per lane are recorded but are never used as a gate.
No LLM was called anywhere in this directory. An earlier audit attempt on
2026-12-01 aborted inside this verifier (it re-dispatched every shipped wire;
the dispatch is *designed* to refuse the parent passthrough of the five identity
lanes). That run was discarded; `verify.ts` now records the expected refusal
(`roundtrip:"refuses"`) and fails loudly on any other refusal. The committed
receipts come from the re-run: 29 lanes, failures = 0, both shards exit 0;
combined into `bench/x208/receipts/ptychion-all-29.jsonl` (ordered by
`bench/x202/lanes.txt`).

## The shipped artifact

- Source: `src/lib/omega/ptychion.ts` — PTYCHION (registered, `family/fidelity: exact`).
  AUSTEROS-lineage HYLE fold with the X208-extended phrase pool, composed in an
  ELACHISTOS-shaped zero-selector mux (PROLOGOS / AUSTEROS / PTYCHION fold / parent).
  Registry key `ptychion`.
- Receipts: `bench/x208/receipts/ptychion-all-29.jsonl` (combined from the two
  shard files of the audit run; per-lane `arm`, `exact`, `roundtrip`, tokens for
  every arm, `ms`). The audit writes per-lane lines incrementally and fsyncs,
  so an interrupted run still leaves the finished lanes on disk.
  Frontier re-verify: `bench/x208/receipts/frontier-check.jsonl` — fresh
  `prologosEncode` equals the X200/X204 receipts on all 29 lanes (zero mismatch
  of either kind).

## Independent reader

- `bench/x208/reader4.ts` — a fresh from-spec implementation of the X208 contract texts
  (imports only the CHIRON tape decoder, the declared parent). Reproduces
  `prices.csv`, `psql-output.txt` and `markdown-table.md` **byte-exactly**. It is one
  reader, in-sandbox, not a model, not a general decoder; kubectl-get-pods is verified
  only by the repo's in-process gates, stated inline.

## Measured, rejected (negative space)

- `bench/x208/pinacotheke.ts` — inline-legend dictionary arm (Greek 1-token codes,
  `DICT…BODY` envelope, minLen 10 / minCount 2). ls-l-real: DICT-wire alone **4 101
  tokens** vs 1 310 parent; substituted source 1 536; family rejected. Search cost made
  the remaining 28 lanes unmeasurable inside the review window (patched: anchor cap 20,
  occurrence recount removed, pre-rank top-150, CLI lane filter). Probe log:
  `bench/x208/pinacotheke-run.log`.
- `bench/x208/taxiarchis.ts` — per-codepoint price of every CHIRON pool slot; optimal
  in-pool reassignment by the rearrangement inequality. All used glyphs already sit in
  the cheapest pool class; gain = 0. Closed for this corpus.
- `bench/x208/cheapowl.ts` — re-emit the tape with codepoints from the cheapest
  sufficient pool (khmer/myanmar/katakana/arabic/union2/union5), verified by
  `chironDecode` equality on the §… segment. Rejected by measurement: single refs cost
  more outside cyrillic on every probed lane (vmstat 175 vs 140; metrics.tsv 209 vs 161;
  prices.csv 137 vs 118). The x108 per-100-glyph-run figures are an adjacency artifact.
- The `verbatim` and `cycle` X208 pool candidates — measured in context and rejected
  by the gate (see receipts' `ptychionTried`); the gate is seen working.
- The `date` candidate — removed at review before shipping (never exercised in context).
- The `c-tape` candidate — admitted on clause-level measurement only; **no c-band lane
  exists in the canonical corpus**. Unexercised in this corpus; stated everywhere.
- `before-head → euro-floor` alias extension — measured −2 tokens on one lane; below the
  ten-token bar; unshipped.

## Proofs of non-regression (per-lane economics)

`bench/x208/verify.ts` — 29-lane audit driver. Shard-able (`<shard> <nshards>`;
the committed receipts were produced as `0 2` and `1 2` on the two cores of the
box). Checks `decoded === source` per lane and re-decodes every shipped message
through `ptychionDecode`. The dispatch is *designed* to refuse wires neither arm
family can read (the canonical parent passthrough of the identity lanes), so a
refusal is expected exactly when the shipped arm is `frontier` and is recorded as
`roundtrip:"refuses"`; any other refusal, or any byte mismatch, is a failure.
Each lane receipt is appended and fsynced as it lands; the runner exits non-zero
if any check fails. Combined from the shard files with
`cat bench/x208/receipts/ptychion-all-29.part-0{0,1}.jsonl \
     | sort by lanes.txt order \
     > bench/x208/receipts/ptychion-all-29.jsonl`.

## Memo A/B (inherited mechanism, not speed work)

`bench/x208/memoab.ts` — prices.csv, default environment: first encode 13 651 ms,
second 82 ms, byte-identical output, same arm, same 104 tokens (the X74 document memo
doing its documented job).

## Rebuild this directory

```sh
npx esbuild bench/x208/verify.ts --bundle --platform=node --format=esm \
  --outfile=bench/x208/verify.mjs --log-level=error
OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1 \
  node bench/x208/verify.mjs 0 2 > bench/x208/audit-shard-0.log 2>&1 &
OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1 \
  node bench/x208/verify.mjs 1 2 > bench/x208/audit-shard-1.log 2>&1 &
cat bench/x208/receipts/ptychion-all-29.part-00.jsonl \
    bench/x208/receipts/ptychion-all-29.part-01.jsonl > bench/x208/receipts/ptychion-all-29.jsonl
# lanes.txt order is 0=ls-l-real …; the two shards stride it (0,2,4… / 1,3,5…)
```
