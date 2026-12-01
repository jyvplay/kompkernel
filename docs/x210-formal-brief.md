# X210 — SYSTOLE brief

Short engineering record for the X210 deliverable. Every claim below is either
backed by a file under `bench/x210/`, a committed receipt from
X200/X208/X209 (re-checked where noted), or explicitly marked not done. No
figure is rounded to look tidy. This file supersedes nothing; it is the record
companion to `docs/codecs.md` §X210 and `docs/codec-abbreviations.md` §X210.

**Runtime honesty.** Encode/decode/verify ran on a shared 2-CPU Linux box with
node 22 (via npx), `tsc --noEmit`, esbuild, git/gh. Wall-clock timings are
noise on this box and are used only as A/B context, never as gates. **No LLM
was called in the encode, decode or verify path**; no model proofread any
message; the web research record below is listed for contrast only and is not
evidence for any codec property here.

## What shipped

- `src/lib/omega/systole.ts` — registered exact codec, key `systole`
  (registry label "Σ SYSTOLE (X210: the contraction …)"). It is **the X209
  KRITERION encoding of the source as the incumbent base, plus a fixed, finite
  set of anchored WHOLE-CONTRACT prefix aliases**: where an incumbent pays a
  multi-token instruction/contract line that its own wire grammar emits at a
  fixed site with fixed bytes, SYSTOLE ships one single Greek capital (each
  exactly one o200k_base token) carrying the same instruction:
  - **S1** euro head `k=v expand print only.` (6 tok) → `Φ`;
  - **S2** KLIMAX_AP head `⁺ = number above + change 2 above.` (11 tok) → `Ψ`;
  - **S3** Before-¶ head `Before ¶ k=v expand print only.` (8 tok) → `Θ`;
  - **S4** PTYCHION short contract (29 tok) → `Λ`;
  - **S5** PTYCHION mid contract (65 tok) → `Σ`;
  - **S6** PTYCHION full contract (113 tok) → `Ω`;
  - **S7** STICHOMYTHIA cue spec (41 tok) → `Π`.
  Each S-arm is prefix-anchored, fires at most once, at most one can match (the
  frames open with disjoint bytes), and is kept only when the **complete
  message strictly measures below the incumbent**. The shipped message must
  re-decode through this module's own dispatch (S-arm restore + the declared
  parent readers) **byte-for-byte for every lane except the parent-passthrough
  lanes whose dispatch refuses BY DESIGN in X209 too** (arm=`frontier`: ls-l's
  X117 tape and the raw identity lanes); on those lanes NO arm fires unless the
  stichomythia reader engages (it does on cue-sheet.md), and the bytes are
  byte-identical to the X209 base otherwise.
- Own dispatch (`sistoleDecode`): S-arm restore (identity on wires without a
  leading alias glyph) routed to the declared parent readers —
  `kriterionDecode` (euro / KLIMAX_AP / HYLE-fold families) then
  `stichomythiaDecode` (the X73 `spec:` head family); if neither engages it
  THROWS. The two readers are prefix-exclusive; no wire engages both. The
  fail-closed gate ALWAYS runs (not only when arms fired — one case stronger
  than the parent's arms-only gate): any disagreement reverts to the unaliased
  base; if the base itself cannot be re-decoded **and no arm fired and the
  parent arm is not `frontier`** the encode THROWS and nothing ships.
- Receipts: `bench/x210/receipts/systole-all-29.jsonl` (29 lanes, frozen
  receipts environment; the run completed in ~1 000 s wall — context only, not
  a gate). `bench/x210/reader6.ts` — a from-spec reader implementing Part A
  (S-arm restore from the printed spec, no codec import) routed to the declared
  parent readers (Part B); it reports per-lane `EXACT via x73-stichomythia` /
  `EXACT via x209-kriterion` / `REFUSED` (identity frontier lanes).
- Registry entry `systole`; not wired into the default TAGSTACK chain
  (`tagstack.ts` untouched); no `OMEGA_SYSTOLE_*` env switches; no wall clock
  is read by any decision; deterministic.

## What did not ship (measured, on record)

- **S8 TAGSTACK frame alias — REFUSED, −34 tok forgone on ls-l-real.** The
  ls-l wire is the X117 ΣΥΝΘΕΣΙΣ fused-tape family. Its only inverses are
  module-internal (`synthesisEncode` re-runs its stages and CRC-checks; there
  is NO standalone from-message reader). Evidence gathered:
  `akribosParentRead` refuses the body (`¶k=v…` is outside the euro envelope);
  `synthesisDecode(wire)` without the X74-chain callback fails the ΣΥΜΦΥΊΑ CRC
  (`synthesis: ΣΥΜΦΥΊΑ body/CRC does not satisfy the fused key`);
  `tagstackDecode` takes the same path and throws the same way. Shipping an
  alias whose own dispatch cannot re-decode the wire would break this
  codec's gate, so S8 is documented as measured-and-refused, not shipped.
- **Preamble elision for the PROLOGOS head corpus-wide** (`k=v expand print
  only.` ×17, ` print only.` ×23 occurrence-tally across the canonical corpus):
  that is the S1 arm and it SHIPS — but a *stack-specific elision of arm-fixed
  trailers inside messages* (e.g. the doubled `k=v expand` trailer some
  prologos wires carry, ≈6–9 tok/lane on 2 lanes) was rejected: it does not
  generalize beyond stack internals, and is not a mechanism class.
- **Run-length encoding of whitespace/newline runs in wires**: measured
  o200k prices (≤80-run ≈ 1–6 tokens regardless of run length) show runs are
  already ~free; an RLE marker costs more than it saves everywhere in the
  corpus. Closed by measurement.
- **Dictionary interning of wire substrings** (general RePair-class; tried at
  byte and token granularity, incl. PUA/§/¶ aliases with legend): loses to the
  frontier parent by ≥1 387 tokens on ls-l-real alone (the parent already
  absorbs these spans; the legend and alias overhead dominate). Consistent
  with X77 MERISMOS, which refused on all measured lanes against the
  pre-X209 frontier. Closed by measurement.
- **Prose compression**: the prose lanes carry no reusable structure at the
  byte/token level (redundancy probe: ≈0 reusable spans); gains come only from
  the S1/S3 frame aliases on the euro/Before-¶ heads, as on the incumbent.

## Generalization ledger (prose / ops / other)

Lane classification (defensible, corpus-wide): prose = llm-answer.md,
email-thread.txt, kb-article.txt; other = json-pkg.txt, code-ts.txt,
unified-diff.patch, metrics.tsv, prices.csv, markdown-table.md,
psql-output.txt, cue-sheet.md; ops = the remaining 18 captured command/system
outputs. Summary of where the X210 gain lands (receipts
`bench/x210/receipts/systole-all-29.jsonl`):

| domain | lanes | X200 | X208 | X209 | X210 | Δ X210 vs X209 |
|---|---:|---:|---:|---:|---:|---:|
| prose | 3 | — | 1 759 | 1 757 | 1 743 | −14 |
| ops | 18 | — | 7 230 | 7 214 | 7 045 | −169 |
| other | 8 | — | 2 729 | 2 723 | 2 542 | −181 |
| **corpus** | 29 | 11 962 | 11 718 | 11 694 | **11 330** | **−364** |

Corpus formula check: 68 (s1 ×17 @−4) + 18 (s2 ×2 @−9) + 6 (s3) + 56 (s4 ×2 @−28) + 64 (s5) + 112 (s6) + 40 (s7) = 364. Lane inventory by arm fired: s1 euro ×17, s2 AP ×2, s3 ×1, s4 ×2, s5 ×1, s6 ×1, s7 ×1 = 25 fired, 4 identity passthrough (lsblk 60, uptime-w 80, free-m 76; no arm fires there). All 29 lanes byte-exact; zero regressions; 25 lanes strictly smaller; 4 byte-identical to all parents.

Net: the S-arm mechanism is content-independent (it inspects only the fixed
contract bytes at the prefix); it fires on prose lanes that carry euro frames
(kb-article, email-thread, and the Before-¶ llm-answer), on ops lanes (all
euco/AP/ptychion lanes), and on other lanes (code/diff/tables/metrics/cue). It
never fires on prose content semantics; prose bytes are untouched. No lane
regresses vs the X209 base (the gate guarantees it; the receipts confirm
losses=0).

## X209 frontier re-verification (required)

Re-ran the X209 verifier from the current source in the frozen receipts
environment (`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0
OMEGA_NO_OROTHESIA=1`): **29/29 lanes byte-exact, corpus 11 694 tokens,
deltaVsX208 = −24, failures = 0, exit 0** (~1 000 s wall; receipts file
`bench/x209/receipts/kriterion-all-29.jsonl` rewritten identically in
tokens/arms — only per-lane `ms` fields differ; committed receipts restored
with `git checkout --` afterwards).

## Math-claims / RH evaluation (X210 edition)

No math result of any kind informs this codec. For the record: the November
2026 Alpöge RH result (≈17.4M Lean lines / 175 187 files; certified 2026-11-21
by the Lean FRO + Mathlib Initiative; the statement equals Mathlib's vetted
RH statement; independent kernel re-checks of shortened normal forms by
Sutherland on 2026-11-25/26) is a genuine, kernel-checked machine proof — and
**provides zero codec lever**. See `docs/codecs.md` §RH-2026 for the full
record (including the unreviewed co-mathematician/agent-sprint claims and why
none of this sandboxes-verifies anything). The only transferable principle
remains verification at the output boundary (Lean's kernel there; this
repository's in-process byte-exact decode here), already load-bearing
throughout this stack. Any claim that RH advances lossless text compression
would be a category error; none is made. Neither RH nor any other math result
was downloaded, compiled or re-checked in this sandbox.

## Live web research record (this turn, new terms/sites)

Searches run this turn (2026-11-30/12-01) with NEW terms/sites relative to the
X209 record:

- `LLM prompt compression survey 2025 2026 lossless token reduction methods comparison`
  — new sites: futureproofmarketer.com (2026-09-23), dipankar.cc (2026-05-03),
  aipromptshub.co (2026-06-08), emergentmind.com (2026-02-25 & 2026-02-04).
  Findings: LLMLingua family = lossy token pruning (2×–20×, 90–99% retention
  claims); CompactPrompt (Choi et al., 2025-10-20) = hybrid pipeline, 53–58%
  reduction on TAT-QA/FinQA, lossy-vs-lossless mixed, not byte-exact; ProCut
  (Xu et al., 2025-08-04, 73–84% attribution pruning, lossy); PartPrompt
  (2024, parse-tree entropy, lossy); LoPace (Ulla, 2026-02-04) = lossless but
  STORAGE-side (BPE+binary packing+entropy coding, 72.2% space savings,
  decompression sub-millisecond) — not a directly LLM-readable message-level
  codec; 500xCompressor (ACL 2025) = soft-prompt, lossy.
  **None are byte-exact, single-message, model-free, chat-I/O codecs — none
  applies to this stack's contract; all are recorded as contrast.**
- `"in-context dictionary" OR "dictionary encoding" LLM prompt lossless
  2026 paper arxiv` — re-checked arXiv:2604.13066 (de Campos et al., submitted
  2026-03-19; LogHub 2.0, Claude 3.7 Sonnet, exact-match ≥0.99 for
  template-based, Levenshtein ≥0.91, 60–80% ratios). The dictionary lives in
  the SYSTEM PROMPT and the claim is "analysis directly on encoded
  representations" — it needs a reader-side instruction channel, which this
  stack's single-chat contract does not have. Pith's machine review
  (2026-05-15; `pith.science/paper/2604.13066`, "T0 review · 2 major / 2
  minor") questions whether the decompression proxy tests the core claim.
  **Excluded on both grounds (no system prompt available; unverified claim
  quality).**
- Previously-collected this same research chain and still binding: LoPace
  (arXiv:2602.13266), LTSC (arXiv:2506.00307, needs fine-tune), CFGzip /
  K-Token Merging / CAFD (out of contract), RLZ-RePair (needs a reference
  corpus), GraSS/RePair family (not LLM-readable), arXiv:2506.01084 (zip2zip).
  All remain excluded; none is claimed beaten anywhere in the X210 record.

## CONTRAST (out of contract or disqualified; none claimed beaten)

LTSC arXiv:2506.00307v2 (light fine-tune); CFGzip arXiv:2605.29986v2
(constrained-decoding token space, not lossless prompt compression); de
Campos et al. arXiv:2604.13066 (system-prompt dictionary; chat-I/O decode
impossible without a system-prompt channel; Pith review 2026-05-15 open);
K-Token Merging arXiv:2604.15153v3 (latent LoRA merge); CAFD arXiv:2609.39953
(audio/video adapted context); LoPace arXiv:2602.13266 (lossless STORAGE
codec; different problem); CompactPrompt (Choi et al., 2025-10-20; lossy
hybrid pipeline); ProCut (arXiv, 2025-08; lossy attribution pruning);
PartPrompt (2024; lossy); LLMLingua-2 (Pan et al., ACL 2024 Findings; lossy);
500xCompressor (ACL 2025; lossy soft-prompt); zip2zip arXiv:2506.01084;
SemToken arXiv:2508.15190; RLZ-RePair (2025-07; reference-corpus SLPs);
Alphabet/Anthropic/OpenAI vendor prompt caching (lossless-ish, but
deployment-side, out of model-free contract). No LLM was called anywhere in
the X210 encode/decode/verify path; no model-readability claim beyond the
from-spec reader (`bench/x210/reader6.ts`) and the X71 record is made.

## Per-lane local leaders (this corpus, receipts-backed)

Local leader = the registered codec with the fewest o200k tokens on that lane
(X200 frontier vs X208 PTYCHION vs X209 KRITERION vs X210 SYSTOLE). Ties on
the three raw-identity passthrough lanes (all codecs = source). Corpus totals:
X200 11 962 → X208 11 718 → X209 11 694 → **X210 11 330 (corpus sum computed from the receipts, never hand-typed)**.

| domain | lane | X200 | X208 | X209 | X210 | leader |
|---|---|---:|---:|---:|---:|---|
| ops | `bench/holdout-x41/ls-l-real.txt` | 1310 | 1310 | 1310 | 1310 | x200/x208/x209/x210 |
| ops | `bench/holdout-x41/ps-aux-real.txt` | 980 | 976 | 975 | 971 | x210 |
| ops | `bench/holdout-x42/dpkg-l.txt` | 623 | 619 | 618 | 614 | x210 |
| other | `bench/holdout/json-pkg.txt` | 653 | 649 | 648 | 644 | x210 |
| other | `bench/holdout-x40/metrics.tsv` | 197 | 161 | 158 | 149 | x210 |
| ops | `bench/holdout-x41/ls-real.txt` | 414 | 410 | 409 | 405 | x210 |
| ops | `bench/holdout-x42/df-h.txt` | 105 | 101 | 100 | 96 | x210 |
| prose | `bench/holdout-work/llm-answer.md` | 664 | 661 | 661 | 655 | x210 |
| ops | `bench/holdout-tbl/df-h.txt` | 160 | 124 | 120 | 111 | x210 |
| prose | `bench/holdout-work/email-thread.txt` | 486 | 482 | 481 | 477 | x210 |
| ops | `bench/holdout-x41/du-real.txt` | 266 | 262 | 261 | 257 | x210 |
| ops | `bench/holdout-x42/lsblk.txt` | 60 | 60 | 60 | 60 | x200/x208/x209/x210 |
| ops | `bench/holdout-x42b/uptime-w.txt` | 80 | 80 | 80 | 80 | x200/x208/x209/x210 |
| ops | `bench/holdout-tbl/kubectl-get-pods.txt` | 300 | 252 | 252 | 140 | x210 |
| other | `bench/holdout/code-ts.txt` | 949 | 945 | 944 | 940 | x210 |
| ops | `bench/holdout-x41/apt-real.txt` | 813 | 809 | 808 | 804 | x210 |
| ops | `bench/holdout-x41/node-help.txt` | 846 | 842 | 841 | 837 | x210 |
| ops | `bench/holdout-x42/findmnt.txt` | 385 | 381 | 380 | 376 | x210 |
| other | `bench/holdout-x40/cue-sheet.md` | 101 | 101 | 101 | 61 | x210 |
| ops | `bench/holdout-x42/ps-ef.txt` | 296 | 292 | 291 | 287 | x210 |
| ops | `bench/holdout-x41/df-real.txt` | 123 | 119 | 118 | 114 | x210 |
| ops | `bench/holdout-x41/ps-real.txt` | 381 | 377 | 376 | 372 | x210 |
| other | `bench/holdout-x40/prices.csv` | 118 | 104 | 104 | 76 | x210 |
| other | `bench/holdout-tbl/psql-output.txt` | 229 | 203 | 203 | 139 | x210 |
| other | `bench/holdout-tbl/markdown-table.md` | 172 | 159 | 159 | 131 | x210 |
| prose | `bench/holdout-work/kb-article.txt` | 620 | 616 | 615 | 611 | x210 |
| other | `bench/holdout-work/unified-diff.patch` | 411 | 407 | 406 | 402 | x210 |
| ops | `bench/holdout-x42b/free-m.txt` | 76 | 76 | 76 | 76 | x200/x208/x209/x210 |
| ops | `bench/holdout-x42b/vmstat.txt` | 144 | 140 | 139 | 135 | x210 |

## Speed

No new speed increase is claimed beyond X209's declared threading (which
carries over byte-identically: the parent frontier and HYLE/BRACHYS plan are
computed once per source). The X210 path adds O(len) prefix compares and at
most one extra complete-message countTokens per fired arm, plus one
unconditional round-trip decode (the parent pays it only when arms fire). Per-lane
wall `ms` is recorded in the receipts for context; wall-clock is never a gate.
Fidelity is unchanged: byte-exactness is enforced by the own-dispatch gate on
every lane exactly as in X209.

## Known limits (honest)

- Gains concentrate on contract-carrying lanes (every euro/AP/Before-¶ lane
  and the four PTYCHION/STICHOMYTHIA table lanes). Lanes without a known
  contract (the three raw-identity passthrough lanes) gain **0**.
- The S-arms re-express fixed English contract bytes as bare Greek capitals;
  the denotation lives in this module's header table and in
  `docs/codec-abbreviations.md`. A reader without the (printed) alias table
  cannot expand `Φ`/`Λ`/… — the same property as the incumbent's PUA aliases,
  stated plainly, not as an advantage.
- This is a frame-alias codec in the PROLOGOS/ELACHISTOS/KRITERION lineage, not
  a new compression primitive; corpus gain is on the order of −364 tokens
  (~3.1 %) — small in absolute terms; never claimed as a breakthrough.
- Not wired into the default TAGSTACK chain; `tagstack.ts` untouched.
- reader6 routes to the declared parent dispatches (it does not re-implement
  the euro grammar or the HYLE fold); its euro-family exactness is exactly as
  strong as the X209 receipts, no stronger. Identity frontier lanes are
  REFUSED by reader6 (they are not decodable by ANY reader by construction).
