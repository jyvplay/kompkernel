# X193 — AUXESIS: implicit phrase learning (experimental, unwired)

Continuation of the user's X187-labelled request after MARTYS. New module: `src/lib/omega/auxesis.ts`.

**No breakthrough or native-chat certification.** AUXESIS implements a different decoder operation from the inspected nearest neighbors, with classical LZMW ancestry; it is not new compression mathematics or a certified all-stack novelty result. No production tokenizer patch is adopted.

## Mechanism

Split on ASCII spaces retaining empty fields. Literal fields emit themselves; `^N` emits an earlier learned phrase. After each emission except the first, learn the concatenation of previous and current emitted phrases, within the paid width/length/dictionary limits. Duplicate entries count. The dictionary starts empty and is never supplied externally.

Example at width 4: `a b ^1 ^2` → `a b a b b a b`.
After `a b`, entry 1 is `[a,b]`; after ^1, entry 2 is `[b,a,b]`. Resolving references before learning prevents self-reference. This example explains the inverse; it is not an isolated native-model trial.

Eight configurations: width 2/4/8/16 × local savings threshold 0/1. Greedy maximum local BPE saving; full-message configuration selection is enumerated, not globally optimal. Reference decisions change future dictionary state. Exact specifications, units, quantifiers, resource bounds and 20 attacks: [model.md](model.md). Ancestry and limits: [novelty.md](novelty.md).

## Repair and executed tests

The initial key described an implemented UTF-16 cap as “characters.” It now explicitly says UTF-16 code units. Historical screen/paid evidence is archived in `receipts/initial`; supplemental pre-repair jobs were stopped. Bundles, unit screen, fresh-source tests and paid phases were rerun. Targeted tests distinguish 1023 versus 1024 emoji at the 2048-unit learned-phrase boundary; dictionary saturation and skipped-entry references are also attacked.

- **8,223 JS checks**, 39 known discovery sources, **220 plans**; exhaustive binary field sequences through length 9.
- Two freshly fetched, pinned complete external documents (Git maintenance; Rust borrowing), **16 plans / 32 additional JS checks**. These are fresh-source discovery, not blinded native evaluation.
- Separate Python implementation: 4,129 core checks plus 16 fresh-source plan checks, including 16 malformed-input refusals. Same author, not independent personnel.
- Five existing mechanism controls on all 41 sources: **681 round-trip plans**, plus **14 structure-specific attacks**. No direct control envelope beats canonical. These are genuine different inverse operations, not five new inventions. [portfolio.md](portfolio.md).
- **1,824 finite mathematical checks**: exact fixed-T moment algebra and explicit density/graph/modal/cardinality transfer tests. Not a Lean proof or verification of RH.

## Paid parent experiments

27 repaired jobs: ten primary lanes, fifteen alternative-width representations and two fresh-source lanes. Each has a 180-second wall cap; stale output is deleted before launch. One primary `ls-l` job timed out; the other 26 completed and decoded exactly in the TypeScript parent+codec reader. No canonical lane wins. The best completed representation per canonical lane is:

| Lane | AUXESIS + parent + key | Canonical |
|---|---:|---:|
| ps-aux | 1157 | 980 |
| LLM answer | 772 | 664 |
| email | 600 | 486 |
| TypeScript | 1101 | 949 |
| node help | 979 | 846 |
| findmnt | 546 | 385 |
| ps | 508 | 381 |
| knowledge base | 762 | 620 |
| diff | 541 | 411 |

These are minima over tested representations, not minima over every possible parse. Standalone raw gains on some ops documents are not substituted for the parent comparison. The fresh-source paid messages cost 3790 (Git) and 1995 (Rust); fresh baseline outcomes are recorded separately in `receipts/heldout-baselines.json`.

Separate Python parent+codec reader: 24 exact candidates, two unsupported parent layouts (the two alternative findmnt messages); no observed mismatch. Canonical reader: 23 exact and six unsupported. A refusal is not proof the original canonical decoder is incorrect.

## Fresh canonical frontier

29 wires, token counts and decoded source bytes rechecked against X192: **unchanged, 11,962 tokens**. Category totals and every lane are retained in `receipts/leaders.json`: prose 1770, ops/tabular 8078, code/struct 2013, other 101. Local absolute savings leaders: email 486, ls-l 1310, JSON 653, cue 101; ops relative leader prices 118. These are finite-corpus leaders, not universal category optimality.

## Whole-stack speed — rejected

Bundle-only experiment bypasses a redundant pretoken regex on **already pretokenized chunks ≥3 units**. Generic short strings, tokenizer, search, budgets and production files stay unchanged. Both arms passed 16,192 count, 12,124 vector, 4,119 merge, 544 threshold, 18,612 pair and **31,084 new chunk-dispatch checks**.

ABBA on six full-stack lanes, after heavy discovery workers exited: **24 identical wires**. CPU B/A **0.993406**, wall B/A **0.992356** (less than 1% aggregate improvement, with lane regressions). Fails the declared ≥10%/no-lane-regression gate. No significant speed claim and no production change. Subprocess timing is not noise-free hardware isolation.

## Native gate and research limits

No external model endpoint or independent participant ran. The source-blind native gate remains **NOT_RUN**. `native_eval.py` freezes canonical and completed candidate prompts and retains a separate private grader manifest. Its 14 scorer tests are synthetic unit tests, not model responses. Share only public prompt bytes with an isolated basic-chat model, collect raw response bytes, and score without trimming or accepting self-report.

Live new-paper/site investigation, individual lab scope, deeper Anthropic count-certificate and OpenAI hosted-pool interfaces, DoubleAI determinant/girth argument and Gemini statement-correction workflow are in [research.md](research.md). No exhaustive all-lab proof audit, theorem-kernel run or full-RH verification is claimed. Recent result hypotheses do not provide a paid BPE/native-behavior theorem.

## Reproduction

From repository root (`npm ci --ignore-scripts`):

```sh
npx esbuild bench/x164/frontier.ts --bundle --platform=node --format=esm --outfile=bench/x193/frontier.mjs
# Archive receipts and empty frontier.jsonl for an actually fresh replay.
python3 bench/x193/frontier-run.py
npx esbuild bench/x193/test.ts --bundle --platform=node --format=esm --outfile=bench/x193/test.mjs
node bench/x193/test.mjs
npx esbuild bench/x193/heldout.ts --bundle --platform=node --format=esm --outfile=bench/x193/heldout.mjs
node bench/x193/heldout.mjs
python3 bench/x193/independent.py
npx esbuild bench/x193/worker.ts --bundle --platform=node --format=esm --outfile=bench/x193/worker.mjs
python3 bench/x193/paid-run.py
python3 bench/x193/extra-run.py
python3 bench/x193/heldout-baseline.py
python3 bench/x193/parent-check.py
npx esbuild bench/x193/portfolio.ts --bundle --platform=node --format=esm --outfile=bench/x193/portfolio.mjs
node bench/x193/portfolio.mjs
npx esbuild bench/x193/control-attacks.ts --bundle --platform=node --format=esm --outfile=bench/x193/control-attacks.mjs
node bench/x193/control-attacks.mjs
node bench/x193/speed-build.mjs
# Execute count/vector/merge/threshold/pair/chunk-{A,B}.mjs correctness gates.
# Time only with other heavy work stopped; optional arguments are actual Node PIDs.
python3 bench/x193/runtime-run.py
python3 bench/x193/validate.py
python3 bench/x193/finalize.py
python3 bench/x193/native_eval.py selftest
# build refuses to overwrite an existing frozen packet.
python3 bench/x193/native_eval.py build
python3 bench/x193/retrieve-sources.py
python3 bench/x193/hashes.py --verify
```

Generated bundles and research caches are excluded from Git. Restore generated tsconfig.tsbuildinfo after compiler validation. Hashes bind finalized sources/receipts; timings are host-dependent. Publication/merge is explicitly independent of scientific acceptance.

## Remaining gap

The requested broad, significantly Pareto-superior, natively decoded codec has **not been demonstrated**. Highest-information next test remains isolated native decoding of the frozen canonical and candidate packets; paid failures already rule out promoting this AUXESIS family as a frontier winner. A further compression experiment should optimize phrase-boundary learning against complete parent costs rather than assuming an implicit dictionary beats an explicit one.

## Final verification ledger

Eight final validation commands passed, including TypeScript and Vite. Native
packet frozen with **55 handoffs** (29 canonical + 26 candidates); **NOT_RUN**.
Fresh Rust parent baseline completed at **1829 tokens**, versus AUXESIS **1995**;
Git maintenance baseline timed out at 180 seconds, so no superiority claim for
that source. `summary.json` reports no measured wins. The two unsupported Python
candidate layouts are alternative findmnt representations, not source mismatches.
Scientific acceptance remains failed/unresolved; publication is not acceptance.
