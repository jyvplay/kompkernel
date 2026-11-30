# bench/x206 — SYLLOGE (X206) receipts and notes

Status: X206 turn, branch `arena/8eb43fa6-kompkernel`.

## What is valid here

- `receipts/sylloge-all-29.jsonl` — full 29-lane verify of `syllogeEncode`
  (`bench/x206-verify.ts`, built with esbuild, run fresh): 29/29 `decoded === source`,
  6 applied (metrics 265, apt-real 2575, cue-sheet 119, prices 193, psql-output 239,
  markdown-table 185), **0/29 wins vs the X200 canonical receipts**. This is the SYLLOGE receipt.
- `ausweep2.log` — AUSTEROS (X71, registered) sweep of the 18 table-family lanes on this
  checkout: fires (and is byte-exact) on metrics 185, kubectl-get-pods 263, df-h(tbl) 151,
  prices 107, markdown-table 162, psql-output 207 — each strictly below the X200 receipt.
  **Not shipped; not wired.**

## What is invalid here

- The X206 frontier replay (`replay.py` + `frontier.mjs`, driven by `bench/x206-all.ts` style
  tallies) was launched on a build in which the SYLLOGE arm had been injected into
  `src/lib/omega/tagstack.ts`. That build mis-measured the euro tournament on psql-output
  (229 clean vs 244 wired, deterministic across fresh processes and across idle-box reruns;
  the compiled bundles differed only by the added module). Two of 29 lanes completed and
  their receipts were **discarded**. After the revert (`git checkout -- src/lib/omega/tagstack.ts`)
  the same harness measured 229 / arm tagstack again (rebuilt bundle, two runs).
  `tagstack.ts` is byte-identical to the receipts-verified parent; do not re-inject.

## The key, and the from-prose reader

The first authored key (54 tokens) was terse and under-specified: it never stated that
`r` is the 0-based modeled-row index, that `exc` indexes are 0-based over all lines, or
what `pad 0/1/2` mean. It was replaced with a complete clause set (104 o200k tokens,
every notation token defined). Verification, per this repository's only offline bar for
"cold-reader decodability": `bench/x206/reader3.py` — an independent Python
re-implementation written from the printed key prose, importing nothing from the
TypeScript module — reproduces all six applied messages byte-exactly (psql-output,
markdown-table, prices.csv, cue-sheet, apt-real, metrics.tsv). No LLM chat was run this
turn; one-chat decodability is supported by the from-prose reader and nothing more.

## Key search (bench/x206-keysearch.ts, -keysearch2.ts)

Coordinate descent over self-describing clause pools, objective = sum of complete-message
tokens over the six applied lanes, gate = applied-on-all-six + decode exact (automatic — the
decoder never parses the key line). With the under-specified 54-token key it reached a
48-token legible floor; rejected in favour of specification completeness. No new-codec
>10-token win results from any key of this grammar — the model family, not the key, is the
constraint. The shipped key is the complete 104-token one; applied-lane sizes: psql 289,
markdown 235, prices 243, cue-sheet 169, apt-real 2625, metrics 315 (0/29 wins vs frontier).

## Notes

- No test runner exists in this repository; verification is by these harnesses plus
  `npx tsc --noEmit` (clean) and `npm run build` (exit 0; the CSS parse warning is pre-existing
  and unrelated — X206 touched no stylesheets).
- `frontier.ts`/`frontier.mjs` are the replay driver retained for provenance; `replay.py` is a
  launcher wrapper. Neither is usable for receipts until someone re-verifies a wiring under
  the X181 fail-closed reader end-to-end.
