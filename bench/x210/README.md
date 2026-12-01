# bench/x210 — SYSTOLE receipts and probe artifacts (X210)

**Environment.** All receipts below were produced in the frozen receipts environment
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`
on a shared 2-CPU box. Wall-clock ms per lane are recorded but are never used as a gate.
No LLM was called anywhere in this directory.

## The shipped artifact

- Source: `src/lib/omega/systole.ts` — SYSTOLE (registered, `family/fidelity: exact`).
  KRITERION (X209) dispatch as the base, plus a fixed, finite set of anchored
  whole-contract prefix aliases (S-arms: S1 euro head, S2 KLIMAX_AP head, S3
  Before-¶ head, S4/S5/S6 PTYCHION short/mid/full contracts, S7 the STICHOMYTHIA
  cue spec), each kept only when the complete message strictly measures smaller
  AND re-decodes through this module's own dispatch; otherwise reverted wholesale.
  Registry key `systole`. One arm (S8, TAGSTACK frame) was measured at −34 tok on
  ls-l-real and REFUSED — see `docs/x210-formal-brief.md` (no standalone reader
  exists for the X117 fused-tape family).
- Receipts: `bench/x210/receipts/systole-all-29.jsonl` — produced from the current source;
  the run completed in ~17–20 min wall on this box (context only). Per-lane
  `systoleTokens`, `x209Tokens`, `deltaVsX209`, `arm`, `sarms`, `exact`,
  `roundtrip` (expected `"refuses"` only on the three raw-identity passthrough
  lanes, where the dispatch is designed to refuse exactly as in X209), `ms`.
  The verifier (`verify.ts`) re-checks every lane against the committed
  X200/X209 receipts and fails loudly on any lane worse than its own X209 base,
  any inexact decode, or any unexpected refusal.
- `reader6.ts` — a from-spec reader: Part A implements the S-arm restore from
  the printed spec (no codec import); Part B routes to the declared parent
  readers (`kriterionDecode` for the euro/HYLE-fold families,
  `stichomythiaDecode` for the `spec:`-head family). It is ONE reader,
  in-sandbox, not an LLM and not a general decoder.

## Local leader accounting

Per-lane local leaders (X200 frontier vs X208 PTYCHION vs X209 KRITERION vs
X210 SYSTOLE) are listed in `docs/x210-formal-brief.md` §Per-lane local leaders,
computed from the committed receipts, never hand-typed.

## Fail-closed contract

- `sistoleEncode` NEVER ships a message that fails to re-decode to the exact
  source through `sistoleDecode`, EXCEPT the parent-passthrough lanes where
  the X209 dispatch refuses BY DESIGN (bytes are identical to the X209 base
  on those lanes, and the receipts record `roundtrip: "refuses"`).
- Any disagreement reverts to the unaliased X209 base; if the X209 base
  itself cannot be re-decoded and no arm fired and the inherited parent arm is
  not `frontier`, the encode THROWS. Fail closed, always — never bytes-guessing.
- `tagstack.ts` is untouched; SYSTOLE is not wired into the default chain.
