# X194 — PROTAXIS: negative paid-compression result

**Not a breakthrough.** New experimental implementation, not an established novel mechanism. No production wiring. Broad paid superiority, native basic-chat behavior and significant whole-stack speed improvement were **not achieved**. Publication/merge does not change these findings.

## What changed
`src/lib/omega/protaxis.ts` implements bounded distinct-word move-to-front ranks. Greek markers address 24 recent qualifying ASCII words; all separators, whitespace and case remain literal. Thresholds 4/8/12 and local token savings 0/1 yield up to six configurations. Classical word-MTF ancestry and overlap with MNEMA mean all-stack novelty is **NOT_ESTABLISHED**. This implementation does not satisfy the requested fundamentally new compression mechanism.

Greedy status: local contextual token replacement decisions, followed by exact whole-message pricing and heuristic plan selection before full parent encoding. Neither global token optimum nor best parented configuration is proved. Key, parent and payload are fully charged in paid trials. Domain, invariant and A–J claims: [model.md](model.md). Six construction artifacts and falsifiers: [portfolio.md](portfolio.md). Research provenance and lab-by-lab caveats: [research.md](research.md).

## Executed evidence
- JS: **3,569 checks**, 41 source files, 156 corpus plans plus exhaustive short lexical histories and targeted attacks.
- Separate Python inverse: **1,782 roundtrips**, nine malformed-input refusals. Separate implementation, not independent personnel. UTF-8 byte comparison; no semantic normalization.
- Five mechanism controls: **681 roundtrips on 41 files**, rerun after correcting duplicate source enumeration. These are existing controls, not five additional inventions.
- Full parent: ten selected-plan jobs, **eight exact completions, two 180-second timeouts, zero wins**. Timed-out ls-l and ps-aux provide no candidate cost. Concurrent timings are not performance comparisons.

| Lane | Paid candidate | Canonical parent | Extra tokens |
|---|---:|---:|---:|
| LLM prose | 759 | 664 | 95 |
| Email | 610 | 486 | 124 |
| TypeScript | 1028 | 949 | 79 |
| Node help | 953 | 846 | 107 |
| findmnt | 576 | 385 | 191 |
| ps | 517 | 381 | 136 |
| Knowledge article | 752 | 620 | 132 |
| Diff | 527 | 411 | 116 |

Sources reused from earlier heldout sets are regression evidence, **not fresh unseen holdouts**. No new full-parent heldout superiority established. Raw-body rankings must not be substituted for these paid results.

## Reconfirmed canonical frontier
Fresh replay: **29 byte-identical wires, 11,962 tokens**, identical decoded source strings. `receipts/summary.json` and `leaders.json` record comparisons against X193. General prose 3 lanes/1,770 tokens; ops/tabular 22/8,078; code/struct 3/2,013; other 1/101. Local absolute-saving leaders remain email 629→486, ls-l 5194→1310, JSON 1152→653 and cue 513→101. Ops relative leader remains prices 582→118. These are corpus leaders, not universal optima.

## Separate speed attempt — rejected
Bundle-only patch dispatches BPE chunks >128 bytes to the existing adjacency heap rather than waiting for >1024. Production tokenizer unchanged. Both arms passed 16,192 count checks and 4,140 merge attacks, including new 128/129-byte boundaries. Isolated six-lane ABBA full-stack experiment, with actual replay workers paused then resumed: **24 identical output wires**.

CPU B/A **0.9804854417420488**; wall B/A **0.9816983144430154**. About 2% measured CPU improvement does **not** meet the preregistered ≥10% whole-stack gate; rejected. See per-lane ratios and CPU totals in `receipts/runtime*.json`. This is not a significant speed breakthrough. No search-budget reduction, changed tokenizer or fidelity concession was adopted.

## Native and proof interfaces
Eight source-blind paid prompts frozen under `native/public/`; grading manifest kept separately. Actual model trials **0**, status **NOT_RUN**. No special system prompt, tools, skills, training or source access would be allowed. The earlier 55 X193 prompts are still available as historical handoffs. No external agent or theorem kernel was run. Executable inversion and compiler success do not establish model behavior.

Highest-information next test: run a frozen handoff through a genuinely source-blind native endpoint, then compare exact returned bytes. That tests behavior only; a pass cannot repair the observed paid losses or establish mechanism novelty. Further compression search needs a different representation, not a rename of this one.

## Reproduction
From repository root after `npm ci --ignore-scripts`:

```sh
npx esbuild bench/x194/test.ts --bundle --platform=node --format=esm --outfile=bench/x194/test.mjs
node bench/x194/test.mjs
python3 bench/x194/independent.py
npx esbuild bench/x194/worker.ts --bundle --platform=node --format=esm --outfile=bench/x194/worker.mjs
python3 bench/x194/paid-run.py
npx esbuild bench/x164/frontier.ts --bundle --platform=node --format=esm --outfile=bench/x194/frontier.mjs
# frontier-run.py resumes only missing lanes; archive its receipts before a fresh replay.
python3 bench/x194/frontier-run.py
npx esbuild bench/x194/portfolio.ts --bundle --platform=node --format=esm --outfile=bench/x194/portfolio.mjs
node bench/x194/portfolio.mjs
node bench/x194/speed-build.mjs
node bench/x194/count-A.mjs && node bench/x194/count-B.mjs
node bench/x194/merge-A.mjs && node bench/x194/merge-B.mjs
# Run alone, or pass actual replay-node PIDs to pause/resume (not timeout-bound jobs).
python3 bench/x194/runtime-run.py
python3 bench/x194/native.py
npx tsc --noEmit
npm run build
python3 bench/x194/finalize.py
```

TypeScript and Vite build passed. No generated bundles committed. Receipts include concurrent replay timings (which include suspension delay), isolated speed timings, source-bound wires, malformed attacks and SHA-256 inventory. CPU/wall values are measured local results, not guarantees for other hardware.
