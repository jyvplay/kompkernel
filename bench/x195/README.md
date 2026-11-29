# X195 — TOMOGRAFI: graph-cut grammar search, negative novelty/gain result

**The requested breakthrough was not achieved.** A new experimental codec-search module was implemented, but no significant general paid improvement, new coding primitive, native-chat confirmation or significant speed improvement was established. It remains unwired. Publication is not acceptance of those claims.

## Result at a glance

| Gate | Actual result |
|---|---|
| New executable artifact | `src/lib/omega/tomografi.ts`: paid-cost pair model, min-cut coalition proposals, exact CHIRON acceptance |
| Canonical replay | **29 identical wires, 11,962 tokens** |
| Canonical candidate search | 16 admitted parents, 13 refused; **13,809 prices** |
| Observed reductions | Email 486→485; vmstat 144→143; both **one token**, both already matched by SYNAIRESIS |
| Contribution of new graph-cut proposals | **Zero winning moves** |
| Fresh heldouts | Two large complete documents timed out at 180 seconds; two supplemental complete documents tied parent at **368** and **1,959** tokens |
| Native model evaluation | **NOT_RUN**, zero model trials; 31 frozen prompts |
| Speed attempt | 24 identical wires; CPU B/A **0.99041654**, wall **0.98608284**; regressions; **rejected** |
| Production changes | None to codec selection, parent stack or tokenizer |

The optional measured two-token reduction sums to 11,960, but **is not a new all-stack frontier**: an existing unwired control already obtains both reductions. Added optimization CPU also prevents calling it a demonstrated Pareto improvement. No >10-token general gain was found.

## Mechanism and novelty
TOMOGRAFI means tomography: measure singleton and pair interactions in paid grammar-rule removal, then use an attractive binary energy model to propose larger coalitions. Each proposed complete message is actually priced and decoded before acceptance. Classical min-cut/submodular energy ancestry; no new mathematical theorem claimed.

This is a distinct proposal algorithm, not a new wire primitive. SYNAIRESIS already eliminates small subsets; ANAPLASIS deletes/remines rules. The ablation is decisive: both tiny improvements here were pair-control moves and SYNAIRESIS reproduces them. They must not be attributed to graph cuts. See [model.md](model.md) for A–J definitions, explicit quantifiers, proof sketch, complexity and 20 deceptive result shapes; [portfolio.md](portfolio.md) for six distinct constructions and structure-specific falsifiers.

Greedy status: exact global minimum only for each **surrogate** cut problem. The two outer rounds accept strictly cheaper real messages and are heuristic/monotone. True BPE cost need not be quadratic or submodular; no global optimum claimed. CPU-bound with explicit caps (50k units, ≤128 rules, ≤64 selected rules, two rounds, 33 cuts per round), no internal clock deadline. Full decoder key/grammar/payload are included in cost.

## Executed verification
- **950 JS unit checks**, including 700 cut problems checked by exhaustive enumeration, 80 generated exact grammar cases with independent tokenizer counts, and ten malformed/parameter refusals.
- **Separate Python:** 700 exhaustive optimum checks, 80 generated grammar inverses, all **16 admitted canonical candidates** and both completed heldout candidates checked byte-for-byte using the existing bounded Python parent reader; five structural/modal counterexamples. This is not independent personnel.
- Five existing mechanism controls, separately run on **41 files**: **1,650 inverse/price assertions**, plus **482 structural attacks** (negative odd integer lifting, odd lengths, repeated/empty tableau fields, Foata Unicode ordering, periodic LF ties, ambiguous Euler walks). They are not five newly invented codecs.
- Speed decoder differential: **6,086 cases per arm**, identical result/error hashes, including malformed wires, empty results, surrogate inputs and FIFO eviction.
- Native scorer: **14 synthetic checks**, not model responses. Thirty-one random-ID public prompt files are separated from the grading manifest. No model endpoint was invoked and no source-aware self-test is represented as blind.
- TypeScript and Vite build passed. Two earlier concurrent Vite builds were killed; their logs are retained. The final build passed after research workers exited, with a 1,800 MB heap limit. Do not count the killed runs as passes.

## Frontier and generalized local leaders
The **canonical configuration** remains exactly the previous configuration and output wires. It is not asserted to be the global optimum across every unwired repository experiment.

| Category | Lanes | Canonical tokens | Local largest absolute saving example |
|---|---:|---:|---|
| Prose | 3 | 1,770 | Email: 629→486 (optional existing-control result 485) |
| Ops/tabular | 22 | 8,078 | ls-l: 5,194→1,310 |
| Code/structured | 3 | 2,013 | JSON: 1,152→653 |
| Other | 1 | 101 | Cue sheet: 513→101 |

Ops relative saving leader: prices 582→118. Full per-lane list and category metadata: `receipts/leaders.json`. Optional candidate category totals are 1,769 prose and 8,077 ops, with code/other unchanged; these are not significant new results.

## Heldout selection and limits
Codec SHA-256 was frozen before retrieval. Complete Git worktree and Rust interior-mutability documents were fetched at pinned commits; both parent jobs timed out, so no superiority comparison exists. We then selected shorter complete Git mailmap documentation and Rust book introduction, **based on size after timeout, not candidate gains**; both completed and tied. All four actual heldout files have no hash match among earlier per-experiment fixture files (`heldout-novelty.json`), which is not a claim that the texts are outside model training data.

An initial Rust error-handling selection matched a historical fixture exactly. It was rejected as fresh, its selection record retained, and replaced before the heldout run. The duplicate remains a historical regression file, not a fifth fresh sample. Source retrieval hashes/commits and frozen codec hash are in `heldout-sources.json`. No candidate source changes followed retrieval.

## Speed experiment and profile
The bundle-only alternative memoized pure CHIRON decoding by exact wire, FIFO bounded at two million input+output UTF-16 units and ≤100k units per entry. No exceptions were cached. Six-lane fresh-process ABBA ran with actual canonical replay node workers paused then resumed; no heldout/profile/build workload overlapped the speed trial.

24 wire hashes matched. Aggregate CPU improved <1%, and JSON/email/diff CPU regressed; required gate was ≥10% CPU and wall improvement without lane regressions. Peak RSS observed across arms: A 453,716 KiB, B 462,708 KiB (observations, not memory guarantees). The patch is rejected, not production code.

A subsequent real CPU profile of kb-article identified GC, countLongRaw and vocabulary work among hotspots. It ran alongside discovery and is **not comparative timing evidence**. Profile sample summaries are retained; the raw profile is an ignored regenerable cache. Previously tested streaming-pretokenization experiments were found in X157/X171/X184, so merely repeating that idea is not labeled a new speed mechanism.

## Research and actual systems
[research.md](research.md) records live searches, new publisher/institutional references, failed fetches and individual reviews of Anthropic, OpenAI, DeepMind, DoubleAI, Meta, Seed, Axiom, Harmonic and a limited xAI search. This was not an exhaustive audit of every lab or newly solved problem. The primary Anthropic page describes a **zero-proportion bound, not full RH**. Three additional pinned proof/history files were retrieved; no Lean kernel or comparator ran. Future-dated release entries were excluded using a pre-cutoff Git commit.

Actual local systems: Node 22.22.3, Python 3.11.2, esbuild, TypeScript, Vite and gh/git; web search/fetch. No independent agents, theorem prover execution, external expert, simulator, GPU inference or native-chat endpoint. See `receipts/research-sources.json` for retrievable pinned sources.

## Reproduction
After installing lockfile dependencies, run from repository root:

```sh
npx esbuild bench/x195/test.ts --bundle --platform=node --format=esm --outfile=bench/x195/test.mjs
node bench/x195/test.mjs
npx esbuild bench/x195/screen.ts --bundle --platform=node --format=esm --outfile=bench/x195/screen.mjs
node bench/x195/screen.mjs
npx esbuild bench/x195/ablation.ts --bundle --platform=node --format=esm --outfile=bench/x195/ablation.mjs
node bench/x195/ablation.mjs
npx esbuild bench/x195/portfolio.ts --bundle --platform=node --format=esm --outfile=bench/x195/portfolio.mjs
node bench/x195/portfolio.mjs
python3 bench/x195/restore-heldout.py
npx esbuild bench/x195/heldout.ts --bundle --platform=node --format=esm --outfile=bench/x195/heldout.mjs
# heldout-run.py reads the final four-file manifest; re-evaluates all four.
python3 bench/x195/heldout-run.py
python3 bench/x195/independent.py
node bench/x195/speed-build.mjs
node bench/x195/decoder-A.mjs && node bench/x195/decoder-B.mjs
# Run alone; optional arguments are actual replay-node PIDs to pause/resume.
python3 bench/x195/runtime-run.py
python3 bench/x195/native_eval.py selftest
npx tsc --noEmit
NODE_OPTIONS=--max-old-space-size=1800 npm run build
python3 bench/x195/finalize.py
```

Canonical replay reuses `bench/x164/frontier.ts` bundled to `bench/x195/frontier.mjs`; `frontier-run.py` resumes missing lanes only. Archive/remove its replay receipts before a fresh full run. Native packet builder refuses to silently overwrite existing challenges. Generated bundles and raw profile are not committed.

## Remaining gap / highest-information next test
A source-blind native endpoint can evaluate the frozen handoffs; that would resolve behavior only, not paid superiority. For compression, the result calls for a representation beyond rule-elimination search or a stronger cost model whose useful proposals beat existing controls on new data. Current evidence does not justify declaring either the target achieved or universally impossible. **H∂**, with the requested broad novel Pareto-superior codec still unmet.
