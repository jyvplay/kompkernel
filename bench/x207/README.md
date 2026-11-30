# bench/x207 — ELACHISTOS (X197) receipts and notes

- `receipts/elachistos-all-29.jsonl` — fresh 29-lane verify of `elachistosEncode`
  under the receipts environment (OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0
  OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1), `bench/x207-verify.mjs` (bundle canary
  asserts the fixed dispatch is present). Fresh PROLOGOS arm counts reproduce the
  committed X204 receipts exactly on all 29 lanes (zero PROLOGOS-MISMATCH lines).
  Result: 29/29 byte-exact; corpus 11962 (X200 receipts) -> 11783 (PROLOGOS) ->
  **11739 (ELACHISTOS; -223 vs X200, -44 vs PROLOGOS)**; AUSTEROS arm fired on
  kubectl-get-pods (263 vs 264), prices.csv (107 vs 118), psql-output (207 vs 229),
  markdown-table (162 vs 172); never worse anywhere. The earlier defective-verify
  artifacts (v1 dispatch: AKRIBOS silent passthrough mis-read as "decoded"; 4/29
  lanes fell back) were discarded; see docs/codecs.md §X197 and the
  docs/x197-formal-brief.md §I repair ledger.
- `elachistos-run.log` — the console log of the receipt run (grep SUMMARY).
- `lineage-probe.mjs` / `lineage-probe.log` — the rejected LINEAGE arm: full-line
  longest-common-prefix shadowing with a `¦N` marker. Byte-exact round trip held on
  all 29 lanes, but the marker overhead beat only the local win on zero lanes vs the
  canonical frontier (0 wins; e.g. node-help affected=4 of 35 LCP-positive lines;
  prefix bytes are mostly pre-merged padding/space tokens in o200k). Rejected.
- `x207-chaincheck` — fresh rebuild of the canonical tagstack check: psql-output
  229 o200k tokens, arm tagstack, decoded===source. Confirms the frontier
  configuration is unchanged from the X206/X204 receipts.
- Wiring ELACHISTOS (or any arm layer) into `tagstack.ts` was NOT attempted this
  turn — the X206 wiring finding stands (deterministic psql tournament flip on an
  added-module build; reverted; mechanism unproven).

Speed / fidelity: see docs/codecs.md §X197 and docs/leaders.md. The X74 document
memo is an exact cache; receipts pin OMEGA_NO_MEMO=1 only for A/B purity.
`bench/x207-memoab.mjs` times a repeat encode on three lanes under both settings
(bytes asserted identical in both legs): memo ON: 1st 9316/3459/2291 ms, 2nd 0/0/0 ms
(psql-output / kb-article / vmstat); memo OFF (OMEGA_NO_MEMO=1): 2nd 1875/1349/204 ms.
Honest reading: the memo makes repeat encode of an unchanged document effectively
free; that is existing stack behavior this turn measured and documented, not a new
speed claim. No code in the default TAGSTACK chain was changed this turn.
