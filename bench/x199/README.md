# X199 — DIAKENON and parent-aware selection

**Result: no Pareto-superior codec established.** New module `src/lib/omega/diakenon.ts` is experimental and unwired. Thirty fully paid trials completed with exact message-only reference decoding; none beats the canonical baseline. Native model behavior remains NOT_RUN. This does not meet the user's requested breakthrough.

## New representation
DIAKENON (gap) uses two-sided historical-gap references. A JSON null reconstructs the uniquely valued nonempty substring between the current left context and the following literal's right context in already-emitted output. It sends neither a length nor an address. Both widths8/16 are offered. Greedy bounded proposals, not optimal parsing. All matching historical gaps must agree; picking the nearest match is unsound.

Domain≤6000 Unicode scalars, gap≤256, JSON≤60000 units. Conservative O(n²Gk) encoder/decoder work under fixed gap/context caps; inherited parent dominates. This is context-copy ancestry, not a certified new mathematical primitive. DEIKTIS, ANAPHORA-FOLD and related existing mechanisms were explicitly compared;444 prior TS files were lexically inventoried, not proved semantically inequivalent.

## Parent-aware experiment: highest-priority prior task completed
All emitted EPOMENO plans were parent-priced on four declared lanes; all DIAKENON plans on four declared lanes. The complete contract+parent message is counted. This is a finite candidate tournament, not global optimality.

| Codec/lane | Plans | Parent cost of direct-best | Best parent-aware cost | Canonical |
|---|---:|---:|---:|---:|
| EPOMENO prose answer |4|763|754|664|
| EPOMENO email |8|581|578|486|
| EPOMENO knowledge article |4|708|708|620|
| EPOMENO ps |7|473|473|381|
| DIAKENON email |2|588|574|486|
| DIAKENON findmnt |2|537|523|385|
| DIAKENON ps |1|471|471|381|
| DIAKENON diff |2|506|506|411|

**Conclusion:** direct ranking is not preserved by the parent. Choosing the other DIAKENON width saves14 tokens in two cases, but these remain losses of88 and138 tokens against the actual frontier. Reporting14 as a frontier improvement would be false. All30 process jobs complete, no timeout or reader refusal. No experimental codec is promoted.

## Verification
-471 JS checks,460 source/wire pairs verified by separately implemented Python substring-search inverse. Same author, not independent personnel.
-25 direct corpus plans. Frozen Git source:2 direct exact plans; frozen Rust source refused by6000-scalar cap. These are reused frozen files, not newly hidden native evaluation data.
-Initial test expected identical local gaps to imply global uniqueness; it failed. Cross-occurrence gap ambiguity explains the failure. Corrected test expectation, added separated-positive case and all lengths1..256 with supplementary scalars, and reran both implementations. No decoder logic was weakened.
-Five distinct existing controls rerun:1650 checks,482 attacks,41 sources. Together with DIAKENON these are six construction branches; only one is new. See `portfolio.md` for explicit proved/gap/falsifier boundaries.
-TypeScript and Vite build exit0. No independent theorem kernel or model endpoint invoked.
-Two candidate native prompt files prepared; zero model responses. The prior strict byte scorer can evaluate a genuinely source-blind run; an executable inverse cannot certify it.

## Frontier
Fresh replay completed: **29 identical canonical messages,11962 tokens**, all decoded UTF-8 bytes equal to sources. The ls-l lane timed out at480s with a650MiB V8 heap, then completed in477.55s under an isolated600s cap with1000MiB heap. Both receipts are retained; the retry is not a speed comparison. Category totals: ops22/8078, code3/2013, prose3/1770, other1/101. Absolute-saving leaders remain ls-l5194→1310, JSON1152→653, email629→486 and cue513→101; relative ops leader prices582→118. Existing optional SYNAIRESIS email485/vmstat143 remain stronger local controls. Full grouped lane/leader rows are in `receipts/leaders.json`. No missing row was filled with an old result.

## Speed and scope limits
No new whole-stack speed gain is demonstrated or promoted this turn. The prior ARIADNE speed probe failed its gate; repeating its small initialization change would not establish a significant stack improvement. Parent-aware selection costs more compute; it is not a speed optimization. Two runners actually overlapped, so their elapsed times are not isolated comparative benchmarks.

A–J model,18 invalid solution shapes and modal countermodel are in `model.md`. Actual recent-paper searches and separate lab-review limits are in `research.md`. No exhaustive review of ALL lab proofs or all semantic codec equivalences, no full-RH verification, and no universal terminal-codec claim is made.

Publication follows the explicit final merge-regardless instruction, not the unmet superiority predicate. Highest-information follow-up: before adding another full-input transform, measure its *incremental* whole-parent cost against already-exploited redundancy; test a shorter, unambiguous representation on disjoint prose/ops only if that cost can amortize. The current all-plans test closes the prior ranking hypothesis for these candidates rather than leaving it as an unsupported recommendation.

## Reproduce
Install with `npm ci --ignore-scripts`. Bundle TS entrypoints with esbuild `--bundle --platform=node --format=esm`; generated mjs files are ignored. Run `test.ts`, `python3 bench/x199/independent.py`, `heldout.ts`, `portfolio.ts`. Bundle `worker.ts`, then `python3 bench/x199/paid-run.py` for30 jobs. Bundle `bench/x164/frontier.ts` to `bench/x199/frontier.mjs`, then `python3 bench/x199/frontier-run.py` for serialized canonical replay. `finalize.py` never fills missing results. Compiler/build: `npx tsc --noEmit`, `npm run build`.
