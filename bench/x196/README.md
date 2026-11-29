# X196 — DEKAPHON, negative paid-parent experiment

**Outcome H∂, not a breakthrough.** Newly implemented but unwired decimal canonical Huffman fields; classical coding, not an established new mathematical primitive. **Zero paid wins**, no native model executions, rejected speed variant. Production encoder/tokenizer unchanged. This publishes reproducible negative evidence; it does not satisfy the requested broad novel native-decodable Pareto improvement.

## Reconfirmed canonical frontier
All **29 fresh replay wires are byte-identical to X195**, totaling **11,962 tokens**. `finalize.py` checks source bytes, message equality and token equality. Categories:

| Category | Lanes | Tokens | Absolute-saving leader |
|---|---:|---:|---|
| Ops/tabular | 22 | 8078 | ls-l: 5194→1310 |
| Code | 3 | 2013 | JSON: 1152→653 |
| Prose | 3 | 1770 | email: 629→486 |
| Other | 1 | 101 | cue: 513→101 |

Ops relative leader: prices 582→118. Existing optional SYNAIRESIS email 485/vmstat 143 controls remain known; they are not new X196 wins. The fixed canonical replay is not a proof of global optimality over every optional control.

## New construction and accounting
`src/lib/omega/dekaphon.ts` splits on exact spaces/LFs or alternating letter/nonletter runs. A ten-ary Huffman tree supplies code lengths; grouped JSON strings supply an in-band canonical codebook; a decimal stream encodes the fields. Leading zeros, empty strings, CRLF and Unicode are preserved. The full inverse contract is charged. Six bounded variants at most; paid trials choose the minimum **direct** variant, not an exhaustive optimum after parenting. See `model.md` for caps, costs, quantifiers, correctness argument and twenty misleading result shapes.

| Canonical paid trial | Parent | DEKAPHON + parent |
|---|---:|---:|
| LLM prose | 664 | 794 |
| Email | 486 | 596 |
| Node help | 846 | 1009 |
| findmnt | 385 | 745 |
| ps | 381 | 714 |
| Knowledge-base prose | 620 | 720 |
| Diff | 411 | 515 |

ls-l, ps-aux and TypeScript hit the **180-second wall cap**; these are not ties or correctness failures. Candidate workers ran concurrently with replay, so elapsed discovery timings are not speed evidence. Direct raw-source savings do not establish a frontier win.

Frozen external-source tests, selected after codec hash freeze, with no prior exact fixture-hash matches:
- Git `git-check-ref-format.adoc`, 5,051 bytes: **1147→1317**, 154.16s.
- Rust `ch06-03-if-let.md`, 6,634 bytes: **1199→1376**, 141.69s.

Sources/commits/hashes are in `receipts/heldout-sources.json`. No claim of training-data novelty. The initial heldout runner used a nonexistent baseline field; it was stopped before a result, corrected to reference tokenization of the complete baseline message, and both affected trials restarted. The initial canonical paid harness also failed before running any job due to an obsolete `sites` field; corrected to `fields`.

## Executed verification
- JS codec tests: **10,999 assertions / 5,341 inverse pairs**, exact reference tokenizer parity, short exhaustive strings, malformed wire and expansion attacks.
- Separate Python implementation: **5,341 inverses +12 external heldout plans**, 300 D-ary weighted merge-cost checks, 12 malformed frames and three modal/boundary checks. Independent implementation, not independent personnel.
- Five existing mechanism controls: **1,650 inverse/price assertions +482 attacks** across 41 sources. `portfolio.md` defines the six construction branches; only DEKAPHON is new. This is not six new inventions.
- Native handoff: **31 randomized-ID prompts**, 29 canonical +2 direct DEKAPHON, 14 synthetic scorer tests, **zero model trials / NOT_RUN**. Share only `native/public/` with a source-blind participant, never grader files or sources. No endpoint was invoked or fabricated.
- TypeScript `npx tsc --noEmit` passed. Isolated `NODE_OPTIONS=--max-old-space-size=1800 npm run build` passed (Vite 25.73s). `git diff --check` passed.

## Rejected whole-stack speed experiment
`speed-build.mjs` changes only generated B bundles: replace 3-byte open-addressed rank lookup with a flat 24-bit Int32 table. This trades **64 MiB** for a direct lookup and is related to X176's prior paged-radix experiment, not a new compression mechanism. Production is untouched.

An initial regex matched the wrong branch and failed compilation; after anchoring the match, rebuilt arms A/B produced identical hashes on **98,310 targeted cases** (all BMP code units including lone surrogates, 32³ ASCII triples and boundaries). The B arm additionally passed **16,192 reference-count checks** across both encodings.

Fresh-process ABBA on six lanes, other replay node stopped during timing and resumed afterward: **24 identical output wires**. Aggregate CPU B/A **1.01107672**, wall **1.01681265**; regresses rather than meeting ≤0.90 gate. Largest observed RSS A **449,376 KiB**, B **527,944 KiB**; observations, not a guaranteed memory bound. **Rejected**. No significant whole-stack speed improvement achieved.

## Research and remaining gates
`research.md` records live new-site primary inspections and individual Anthropic/OpenAI/DoubleAI/DeepMind interfaces, plus pinned Lean source hashes. No local Lean kernel executed. Semantic Huffman is rejected for byte collisions; density is not RH, high girth is not unique walks, hierarchical path cost is not BPE cost. Date baseline is November 14, 2026; conflicting later-dated retrieved claims are not accepted as current fact.

Unmet: broad paid gains, all-stack novel primitive, native basic-chat evidence, material speed improvement. No impossibility theorem is claimed. Highest-information behavioral next step is an independently executed frozen native packet; it would still not rescue the negative paid-cost result. New compression discovery needs a different representation rather than relabeling these losses.

## Reproduction
```sh
npm ci --ignore-scripts
npx esbuild bench/x196/test.ts --bundle --platform=node --format=esm --outfile=bench/x196/test.mjs
node bench/x196/test.mjs
python3 bench/x196/independent.py
npx esbuild bench/x196/worker.ts --bundle --platform=node --format=esm --outfile=bench/x196/worker.mjs
python3 bench/x196/paid-run.py
npx esbuild bench/x196/heldout.ts --bundle --platform=node --format=esm --outfile=bench/x196/heldout.mjs
python3 bench/x196/heldout-run.py
npx esbuild bench/x196/portfolio.ts --bundle --platform=node --format=esm --outfile=bench/x196/portfolio.mjs
node bench/x196/portfolio.mjs
node bench/x196/speed-build.mjs
node bench/x196/count-B.mjs
node bench/x196/target-A.mjs
node bench/x196/target-B.mjs
# With all discovery workers idle; optional PID args pause actual node workers:
python3 bench/x196/runtime-run.py
python3 bench/x196/native_eval.py selftest
python3 bench/x196/finalize.py
```

Replay: bundle `bench/x164/frontier.ts` to `bench/x196/frontier.mjs`; `frontier-run.py` resumes missing lanes from `receipts/frontier.jsonl`. To force a fresh replay, archive prior output and initialize that file empty. Native build refuses to overwrite existing randomized IDs. Final hashes cover experiment files except generated bundles and the hash manifest itself. Publication/merge is not scientific acceptance.
