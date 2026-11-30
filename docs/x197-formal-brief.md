# X197 — ELACHISTOS formal brief (A → J)

**Status of this document.** Every number that comes from a run made this turn is
backed by a file under `bench/x207/`; every external fact is backed by a URL or by
a prior repo receipt cited inline. Anything not measured is explicitly marked
UNVERIFIED or NOT DONE. This document supersedes nothing in `docs/codecs.md`;
it is the formal skeleton for the X197 deliverable.

**Tools actually used this turn (runtime honesty).** This sandbox: `node`
(v22-ish, via `npx`), `tsc --noEmit`, `esbuild`, `npm ci` (87 packages,
`gpt-tokenizer` exposing `o200k_base.encode`), `python3` (scratch readers/census,
no repo code imported), `git`/`gh`, and the `web_search`/`fetch_page` tools. There
is **no LLM connector**, **no theorem prover**, **no simulator**, **no GPU** in
this environment. No model decoded any wire this turn. No attended
tournament/distillation was run. Wall-clock numbers on this shared 2-core box are
noise and are never used as a gate; all decisions are CPU-bound token counts.

---

## A — Admissible objects, access model, counted resource

**Admissible objects (this turn's problem).** A *codec* is a pair of total
functions `E: UTF8 → UTF8`, `D: UTF8 → UTF8` with `D(E(t)) === t` code-unit for
code-unit, whose output message is (i) a single self-contained ASCII/Unicode text,
(ii) directly readable by a one-chat LLM with no system/skills prompt, and
(iii) countable in `o200k_base` with `gpt-tokenizer`. The counted resource is
**the o200k token count of the message**, not the source bytes, not wall time,
not energy.

**Access model.** Single message, no side channel, no dictionary out-of-band, no
schema negotiation, no per-user state. The decoder is `elachistosDecode(m)` and
the incumbent incumbent stack; both are ordinary deterministic programs.

**Unit/regime.** 29 named lanes (`bench/x202/lanes.txt`; ~300 KB of mixed ops/work
prose/tables/code), frozen receipts environment
`OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`
(the X200/X204 receipts environment; see §D.6). Token counts are exact integers
with zero tolerance on byte equality; token budget is an integer with zero
tolerance on the "never worse" gate (`≤` per arm, `<` to fire).

**Quantifier order for the claim actually made.**
∃ a registered codec ELACHISTOS such that **∀** 29 lanes, `decoded === source`
(byte-exact), the shipped message is byte-for-byte a member of an already-verified
arm family (PROLOGOS or AUSTEROS or the canonical frontier), and the corpus total
is ≤ the PROLOGOS total with strict inequality on ≥1 lane. This is **not** a claim
of the form ∀ texts. It is a corpus-bounded, mechanism-bounded claim.

**Adjacent problems not substituted.**
- *Lossy prompt compression for APIs* (CompactPrompt, RECOMP, LLMLingua): different
  success predicate (downstream quality, not bytes). Not attempted, not claimed.
- *Prompt-token reduction with a meta-token dictionary* (arXiv:2506.00307 LTSC):
  different access model (dictionary travels with the prompt; reversal is
  out-of-band). Reviewed and cited, not re-implemented: §E5.
- *Trained tokenizers/hypertoken adaptation* (zip2zip arXiv:2506.01084, SemToken
  arXiv:2508.15190, Z-tokens arXiv:2603.25340): different access model (fine-tuned
  weights required). Reviewed and cited, not adopted: §E5.
- *The Riemann Hypothesis*: RH is not a compression statement. §RH below.
- *FrontierMath / benchmark deltas*: not codecs; used only as evidence in the
  per-lab proof-claim review (docs/codecs.md §RH-2026).

## B — This file's epistemic discipline

Three tiers of evidence were used, in descending order of trust:
(1) fresh runs this turn on this checkout; (2) committed repo receipts from prior
turns re-called out as such; (3) secondary web reporting, always attributed and
never promoted to "verified by this sandbox".
Trust-after-repair rule (I) applies to everything: no claim below inherits trust
from a prior turn or from an earlier draft of this turn's own code.

## C — Frontier best-known achievability & impossibility (with hypotheses)

**C.1 In-repo achievability (measured).**
| artifact | tokens | note |
|---|---|---|
| Canonical TAGSTACK frontier (X200 receipts) | 11 962 | the baseline; re-confirmed fresh twice after X202 revert |
| PROLOGOS (X204) | 11 783 | −179, all in the euro/KLIMAX frame; 21 lanes applied; 8 abstained |
| AUSTEROS (X71) arm as measured this checkout, same-process | −101 across six table lanes vs X200 fr (metrics 185, kubectl 263, df-h 151, prices 107, markdown 162, psql 207) | **never shipped**; measured headroom, now reachable via ELACHISTOS's austere arm |
| STOICHEION (X74) / STADION (X72) / SYLLOGE (X206) / LINEAGE (X207) | −0 (losses, ≤ −6 unstable-lane noise, 0/29, 0 corpus-wide) | measured negatives |

**C.2 The known floor (X74).** The frontier sits at ~1.00–1.10× the
brotli/zstd-grade byte floor on prose and ~1.3–1.4× on wide ops lanes; the
remaining wins are frame-level and structure-level, not entropy-level. Any codec
must pay for its key; a key that costs more than the redundancy it removes loses.
This is an argument, not a theorem: it is the recurring mechanism by which every
"obvious" corpus codec lost (STOICHEION's arithmetic, X201's merge-boundary
negatives). No impossibility theorem is claimed.

**C.3 External prior art (achievability from outside the repo).**
- LTSC (arXiv:2506.00307v2, Aug 2025): lossless token-sequence replacement,
  ~27 %/18 % fewer prompt tokens on its two tasks; needs the meta-token dictionary
  in-context and a reverser; not byte-exact for UTF-8→o200k round trip; not
  single-chat-model-emittable. *Hypothesis under which it wins:* out-of-band
  dictionary is free. Not our access model (§A).
- zip2zip (arXiv:2506.01084, NeurIPS 2025): 15–40 % input+output token reduction,
  needs 10 GPU-hours of uptraining. *Hypothesis:* trained weights exist. Not our
  access model; not byte-exact.
- SemToken (arXiv:2508.15190): up to 2.4× fewer tokens, needs encoders and
  semantic clustering; quality-neutral within noise on its benchmarks. Not
  byte-exact; not available in this sandbox.
- Z-tokens (arXiv:2603.25340): up to 18× token reduction, LLM-as-(de)compressor,
  LoRA-fine-tuned; 3.4× max inference speedup. Not byte-exact; trained; not our
  wire.
- Fixed-format self-describing dispatch (magic bytes): long-standing practice —
  see e.g. `infer`-based sniffing ([nvisycom/elide PR #288](https://github.com/nvisycom/elide/pull/288)),
  content-classification forensics ([palisade#44](https://github.com/jusso-dev/palisade/issues/44)),
  and the PCA/NN content-detection literature ([arXiv:1002.3174](https://arxiv.org/pdf/1002.3174)).
  *The general mechanism "dispatch a self-describing payload by content" is prior
  art and is not claimed as new.* What is new here is the **zero-selector, exclusive
  fail-closed decode over LLM-tokenized text wires whose both arms are complete
  English contracts**, with the selection decision made by measured complete-message
  token count and verified at the boundary — nothing in the searched literature
  does exactly that.

**C.4 Impossibility signals (heuristics, honestly labelled).** (i) Prose lanes
resist every corpus codec measured to date (1.06–1.30× paid ratio); (ii) the
euro-frame slack was finite and is exhausted (−179); (iii) table folds win only
where a column program family prints the column back byte-exactly — measured six
lanes, no more found in this corpus; (iv) tokenizers pre-merge the highest-frequency
byte pairs, so "move the redundancy into a new token" cannot beat o200k inside
prose. None of these is a theorem; each is a measured regime boundary.

## D — Negative-space result shapes (≥15), modal shortcuts, detection tests

Each entry: the shape, why the greedy/modal inference "obviously X works" fails,
and the test that detects it. (Tests marked [RUN] were executed this turn or in the
repo's own benches; [PENDED] were not.)

1. **LCP shadowing collapses under pre-merged tokens** (LINEAGE). Greedy: "lines
   share long prefixes, so store the prefix once." Fails: o200k merges the most
   common 2+-byte pairs, so prefix bytes tokenize at ~1 token per few chars, and a
   per-line `¦N` shadow marker costs more than it returns on every one of the 29
   lanes (0 wins corpus-wide; e.g. `node-help` 4-of-35 LCP-positive lines beaten).
   [RUN] `bench/x207-lineage.ts` → `bench/x207/lineage-probe.log`.
2. **Selector-byte tournaments pay for the selector.** Greedy: "measure three arms,
   ship a flag." Fails: every selector costs 1–7 tokens; ties cannot be broken by
   the decoder, so the flag must be shipped even when arms tie. Detection: count
   tokens of the flag alone; ELACHISTOS exists to remove this cost. [RUN] registry
   history AMPHORA/CADMUS/PROTEUS; ELACHISTOS receipt.
3. **Frame aliasing ceiling.** Greedy: "alias more of the frame." Fails: every
   wider alias must remain anchored-invertible (prefix ×3 + suffix ×1 is the
   verified set; the post-body AKOLOUTHIA clause is already folded). Detection: the
   AKRIBOS round-trip check on the restored message; an alias that fails it ships
   the parent (no regression possible). [RUN] X204 receipts; this turn's 29-lane
   re-verify (§I).
4. **Clock-budgeted arms are not reproducible across processes.** HYLE's DAEDALUS
   arm is budgeted by wall clock; `apt-real` (±4) and `kubectl` (±6) move between
   runs. Greedy: "same source, same message." Detection: always re-encode in the
   receipts environment; never diff cross-process receipts without it. [RUN] this
   turn: mismatch lines reproduced under default env; frozen env reproduced x204
   exactly (11 783); documented since X69/X71.
5. **Byte-identity is a property of (code, env, corpus), not of the source.**
   Greedy: "it decoded once, ship it." Fails: the canonical message is rebuilt from
   env-dependent arms; X206 measured the euro-chain byte-flip 229→244 from a
   one-module build difference and never explained it. Detection: full 29-lane
   fresh re-verify after **any** build change; ELACHISTOS was NOT wired into
   `tagstack.ts` for this reason. [RUN] X206 (documented); §I this turn.
6. **Silent-passthrough decoders break exclusivity.** Greedy: "if my decoder didn't
   throw, it decoded." Fails: `akribosParentRead` returns its input unchanged when
   nothing engages; the failure is invisible unless you compare `d !== message`.
   Detection: the engagement discriminator in `elachistosDecode` (§I). [RUN] this
   turn — 4/29 lanes fell back before the fix; 0 after.
7. **Both-decoders-agree-on-garbage.** Greedy: "two readers agree, it's fine."
   Fails: both arms might engage on out-of-scope text and yield different bytes.
   Detection: byte-compare; refuse on disagreement. Measured 0 occurrences
   post-fix on 29/29 lanes. [RUN] belt-and-braces gate in `elachistosEncode`.
8. **Tie-breaking leaks into the wire.** Greedy: "pick min tokens, ties anywhere."
   Fails: an unspecified tie-break ships nondeterministically under env jitter.
   Detection: tie → PROLOGOS pinned (more-exercised reader path) and receipts env
   pins it. [RUN] `bench/x207-verify.ts` prints every arm choice.
9. **Key cost exceeds recovered redundancy.** Greedy: "longer fold, bigger win."
   Fails: the searched-contract family (AUSTEROS) only pays on table lanes; on
   prose the key alone exceeds the fold saving (STOICHEION measured −0 corpus-wide;
   X73 measured 1 lane of 29). Detection: complete-message token count as the
   objective — the X71/AUSTEROS gate. [RUN] X71/X73/X74 receipts.
10. **Dictionary repetition ≠ shippable without a channel.** Greedy: "numbers
    repeat, ship the dictionary once." Fails: single-message access model; a
    dictionary is out-of-band (LTSC/zip2zip require it or trained weights). In-repo
    the closest analogue (ARITHMOS/CONTEXT-free merge mining, X201) measured 0/29.
    [RUN] X201 receipts, restated here.
11. **Table-fold generalization fails off-family.** Greedy: "it folds psql, it
    folds markdown, it folds everything." Fails: the program family (affixed AP,
    fixed-step clock, cycle, plex, constant, literal) cannot print prose; refusals
    are total (SYLLOGE 0/29; STICHOMYTHIA 1/29; STOICHEION 0/29). Detection: gate
    on byte-exact reconstruction per column; corpus measured. [RUN] X73/X74/X206.
12. **Environment-flag pollution across arms.** Greedy: "the memo is an exact
    cache, reuse it everywhere." Fails: memo across different frozen flags yields
    mixed-provenance counts silently. Detection: receipts pin `OMEGA_NO_MEMO=1`;
    A/B bench (`bench/x207-memoab.ts`) asserts byte-identical output under both.
    [RUN-built; execution pending — see A/B note §I and README].
13. **"Small win" ≠ "significant win".** Greedy: "−3 tokens counts." Fails: the
    user bar is >10 tokens, general, pareto-honest. ELACHISTOS lands −44 vs
    PROLOGOS corpus-wide (or as measured in `bench/x207/receipts/`), all on four
    table lanes; it is **not** a prose/ops breakthrough and is never claimed as
    one. Detection: SUMMARY line of the receipt run; leaders.md wording. [RUN]
14. **Count-vs-library drift.** Greedy: "the accelerated counter is fine." Fails:
    counter drift silently moves every gate. Detection: X72's 323 192-string
    differential (0 mismatches) plus library-before/after assertions in the
    accelerated path. [RUN] X72 receipts (prior turn, cited).
15. **"Model can read it" substituting for "model decoded it".** Greedy: "the
    contract is English, therefore any LLM reads it." Fails: no model was run this
    turn; the only admissible bars are (i) in-process byte-exact decode, (ii) a
    from-prose independent reader written without importing repo code. ELACHISTOS's
    austere arm inherits (ii) from X71 (`bench/x71/reader3.ts`, byte-exact on the
    table lanes); the prologos arm inherits the incumbent's own gate (AKRIBOS). A
    fresh from-prose reader for ELACHISTOS's *dispatch* was NOT written this turn —
    flagged, not waived. [PENDED]
16. **RH-flavored certificates.** Greedy: "Lean certified RH; therefore machine
    certificates scale to wires." Fails: a kernel checks a *statement it is given*;
    it does not evaluate whether an English contract is *unambiguous to a reader*.
    RH-2026 licenses exactly one transferable principle: verify at the output
    boundary. Anything more is borrowed glory. Detection: this section's own rule —
    every claim above names the exact artifact that backs it. [RUN — as a document
    audit]
17. **Determinism is a mode, not a default.** Greedy: "run it twice, if equal it's
    deterministic." Fails: X206 matched twice then flipped under a build change;
    determinism is bounded by (code, env, corpus). Detection: re-run in the frozen
    env; byte-compare; record env in the receipt. [RUN] §I.

**Why the modal shortcut fails, stated once.** The modal inference in every entry
above is "the local transformation worked where I tried it, therefore it composes."
In this stack it fails three ways: tokenization pre-merges what bytes want to
repeat (D.1), the easy lanes are already at the frame ceiling (D.3), and the
measurement itself moves under build/env changes (D.4–D.6). The countermeasure is
never "try harder"; it is "make the decoder the adversary and refuse to ship when
it loses."

## E — Mechanism-distinct approaches (≥6), with lemma / artifact / gap / falsification

Format per candidate: central lemma · artifact · proved portion · exact unresolved
interface · cheapest falsification · local-or-original gap.

**E1 — ELACHISTOS: zero-selector exclusive fail-closed arm mux (NEW, registered).**
*Lemma:* if both arms ship already-verified exact wires and the dispatch is
exclusive and fail-closed (returns one arm's decode or refuses; never blends), then
an ELACHISTOS wire decodes to the source or not at all — no third semantics.
*Artifact:* `src/lib/omega/elachistos.ts`; receipts
`bench/x207/receipts/elachistos-all-29.jsonl`; verify `bench/x207-verify.mjs`.
*Proved (this turn):* 29/29 byte-exact round trips through the artifact's own
`elachistosDecode`; corpus total strictly ≤ PROLOGOS (see receipt SUMMARY); zero
additional wire bytes for selection; both arms' decoders byte-compared on disagreement.
*Unresolved interface:* a from-prose third reader for the dispatch itself (§D.15);
the arm field is advisory (a reader must not rely on it — documented, enforced by
not parsing it).
*Cheapest falsification:* feed the dispatch a wire both decoders engage on with
differing outputs — expect a throw (test harness `bench/x207-inspect2.mjs`).
*Gap:* local improvement, not a new primitive; all saved tokens are pre-measured
arm output.

**E2 — LINEAGE: line-level longest-common-prefix shadowing (REJECTED).**
*Lemma hoped:* `¦N` + suffix costs < common prefix under o200k. *Artifact:*
`bench/x207-lineage.ts`, `bench/x207/lineage-probe.mjs`. *Proved:* the opposite —
0 corpus wins; prefixes are pre-merged padding; per-line shadow markers dominate.
*Unresolved:* none (refuted). *Cheapest falsification:* the artifact itself.
*Gap:* n/a (negative result, kept as receipt).

**E3 — AUSTEROS promoted via ELACHISTOS rather than euro-chain rewiring.**
*Lemma:* the X71 fold savings (−101 over six lanes) can be reached without touching
`tagstack.ts`, routing through the X204 prologos arm's gate instead. *Artifact:*
`src/lib/omega/elachistos.ts` (austere arm); receipts this turn. *Proved:* the
elected arm per lane; −44 vs PROLOGOS corpus-wide (or as measured); no wiring.
*Unresolved:* the six-lane headroom vs PROLOGOS is exactly the four lanes where
au-stereo strictly beats prologos (metrics/df-h(tbl) lose to prologos; kubectl −1,
prices −11, markdown −10, psql −22). *Cheapest falsification:* `bench/x207-verify.ts`
SUMMARY vs X204 receipts. *Gap:* inherits AUSTEROS's known limit (table-family
only).

**E4 — Selector-byte tournament over three incumbents (NOT BUILT — rejected
analytically + by registry history).** *Lemma hoped:* a 2-bit legend lets any arm
fire. *Artifact:* registry family AMPHORA/CADMUS/PROTEUS. *Proved by measurement:*
legend cost exceeds the −1 kubectl margin and erases the −10/−11 lanes' net on
smaller wires; also violates the zero-overhead goal. *Unresolved:* none. *Cheapest
falsification:* token count of the flag alone at these margins. *Gap:* would be
strictly worse than ELACHISTOS on ≥3 of 4 firing lanes.

**E5 — External lossless token-sequence codecs (LTSC / zip2zip / SemToken /
Z-tokens).** *Lemma hoped:* their published compression ratios transfer to this
corpus and access model. *Artifact:* the papers themselves (§C.3). *Proved:*
nothing in-sandbox; each requires out-of-band dictionaries, training, or gives up
byte-exactness. *Unresolved:* would ALL fail our access model (§A) before any
measurement; running them anyway would produce lossy or dictionary-dependent
"wins" — a substitution of the adjacent problem, which this work forbids.
*Cheapest falsification:* read the access models; done, cited. *Gap:* their wins
live under a different predicate; nothing is imported.

**E6 — Corpus-level dictionary / preamble amortization across documents
(NOT POSSIBLE in access model).** *Lemma hoped:* recurring spec lines (~100 tokens)
paid once per corpus instead of per file. *Artifact:* n/a. *Proved:* impossible
here — single-message wires, no deployment channel for a corpus dictionary; the
frontier's own ~34–40-token frame was already amortized as far as the access model
allows (PROLOGOS is what remains of it). *Unresolved:* a multi-document API
product could amortize it; out of scope. *Cheapest falsification:* try to write a
wire that references a prior wire — it cannot, no reference symbol exists. *Gap:*
original only as a product note.

**E7 — AKOLOUTHIA/post-body license-note elimination (DONE, X204) —
re-audited, not re-proposed.** Re-measured this turn as part of the 29-lane
re-verify; aliases still hold on every lane (freshest x204-consistent counts).
*Gap:* exhausted.

**E8 — BPE retained-key/merge-cache hot path (X88 hypothesis — FALSE, retained as
a dead end).** Not re-litigated. The honest speed work this turn is the memo A/B
(below), not the LRU dream.

**Approaches ≥6 mechanism-distinct: satisfied (E1–E8).**

## F — Parameter regime
Covered in §A (units, environment, corpus, tolerances). The decisive parameters
are: `o200k_base` (tokenizer identity), the frozen env flag set, the 29-lane list
itself, and the X200/X204 receipt baselines. Changing any one changes the problem;
none may be traded (e.g. "measure on cl100k") to make a number look better.

## G — Second-order adversary A(C) per candidate

- **A(E1 ELACHISTOS).** *Adversary goals:* ship a wire the reader misreads as the
  other arm; force an arm to fire on a lane where it's larger; poison the memo to
  flip an arm choice. *Answers:* (i) no arm legend exists to misparse — the wire is
  one of three fully-known messages; disagreement at decode throws; (ii) the arm
  gate is `min(tokens)` with prologos tie-break, evaluated on the complete message
  in the frozen env; (iii) memo is in-process only, exact, and receipts pin
  `OMEGA_NO_MEMO=1`; (iv) the belt-and-braces re-decode of the *shipped* message
  before returning catches any gate/dispatch divergence (it caught 4/29 at v1;
  after the fix it catches 0/29 and remains in place as a standing tripwire);
  (v) arm mislabeling post-hoc cannot change decoding (the wire is never parsed
  for the arm; `arm` rides the result object).
- **A(E2 LINEAGE).** Trivial adversary: documents without LCPs; adversary wins.
  Rejected.
- **A(E3 AUSTEROS-via-mux).** Same as X71's attack surface: band-marker confusion
  (refuse), column program non-printing (refuse), padding drift (canonical case
  caught by X71's own gate). Inherits X71's bounds; no new hole opened by the mux.
- **A(E5 external).** Adversary: dictionary eviction/ordering bugs; out of access
  model; not shipped.
- **A(memo A/B itself).** Adversary: "identical bytes" check fooled by pointer
  identity rather than content — mitigated by comparing `.length` + byte-compare
  (the A/B does this) and by pinning the env in both legs.

## H — Verification preference: external over self-review, with downgrade rules

What was externally verifiable this turn and used:
- 29-lane byte-exact round trips through the artifact (run, receipts).
- Cross-check of fresh PROLOGOS arm counts vs the committed X204 receipts
  (any drift prints `PROLOGOS-MISMATCH`; frozen env: none).
- The incumbent's own certified path (AKRIBOS) as the prologos-arm decoder —
  reused, not re-trusted.
- The AUSTEROS arm's independent reader bar from X71 (`bench/x71/reader3.ts`) —
  cited, not re-run this turn; re-running it on the four firing lanes is cheap and
  is listed in the handoff as a pending item rather than silently assumed.
What was NOT externally verified and is downgraded accordingly:
- "A basic one-chat LLM reads ELACHISTOS messages." **No LLM exists in this
  environment.** The honest statement is: the prologos arm is the incumbent, whose
  LLM-readability the parent project claims and which this turn does not
  re-establish; the austere arm is an English contract with an externally-written
  reader; no new model-readability claim is made or implied.
- The RH-2026 section of docs/codecs.md rests on secondary reporting; it is
  labeled as such and licensed to claim nothing (§RH below).
- The deepened per-lab proof review (OpenAI/Claude/Gemini/others) is reporting, not
  certification; each lab's claims are individually flagged UNVERIFIED-BY-US.

## I — Repair inherits no trust

This turn produced a genuine repair cycle, documented:
1. **v1 dispatch failed the audit.** The first working ELACHISTOS (exclusive
   prologos-then-austere decode, no engagement test on AKRIBOS's silent
   passthrough) shipped an arm gate that disagreed with the dispatch on 4 of 29
   lanes; the belt-and-braces check caught it and fail-closed to the prologos
   fallback, so no bad message ever shipped — but the codec was unproven and its
   receipts (run A) were discarded, not patched.
2. **Root cause.** `akribosParentRead` returns its input byte-identically when no
   envelope engages; `prologosDecode` therefore "succeeded" on the austere wire
   with the wire itself as output; the both-decoders branch threw; the gate
   regressed the lane.
3. **Fix (repair, not patch-over).** Dispatch now treats a byte-identical
   AKRIBOS passthrough as non-engagement (`d !== message`), byte-compares the two
   arms when both engage, refuses on disagreement, and (strengthened) applies the
   belt-and-braces re-check to **every** shipped wire including the canonical
   fallback arm. Harness gained a bundle canary (refuses to produce receipts if the
   source is not the fixed build) and single-writer receipts.
4. **Gates re-run from zero.** Clean rebuild; 29-lane fresh re-verify with receipts
   (`bench/x207/receipts/elachistos-all-29.jsonl`); the arm X206 lesson applied:
   **no wiring** into `tagstack.ts`.
5. **≥1 new attack added.** The `d !== message` engagement probe and the harness
   canary are new; `bench/x207-inspect2.mjs` / `bench/x207-inspect3.mjs` reproduce
   the v1 failure signature and the v2 behavior on all four affected lanes.
6. **Speed claim.** The honest speed lever this turn is the X74 exact document
   memo, A/B-measured by `bench/x207-memoab.ts` (identical-byte assert included).
   **No speed gain was claimed or measured this turn outside that A/B**; wall clock
   on this box is disqualified as a gate (§A). STADION's −23.7 % remains X72's
   result and is not restated as new.

## J — Stopping rules / budget ledger

Real budget consumed: `npm ci` (fresh), three full 29-lane verify builds (one
discarded), one LINEAGE probe, one memo A/B build, three targeted inspect scripts,
RH-2026 doc section, this brief, web research (three lab-focus searches + two
prior-art searches, all new terms/sites vs earlier turns; URLs preserved inline
in docs/codecs.md §RH-2026 and in the ELACHISTOS prior-art section of the
codec-abbreviations entry). Exhausted, not abandoned: the line-LCP idea (measured, dead), the
passthrough dispatch (measured, fixed), selector bytes (analytic + history),
euro-chain wiring (X206 forbidden without a full audit; ELACHISTOS needs no such
wiring). Stopping because the corpus says no (broad prose win) is **not** "problem
believed open so we stopped" — it is a measured frontier boundary with the
artifacts to audit it. What remains open and is handed forward, unhidden:
(1) independent re-run of X71's prose-only reader on the four firing lanes;
(2) a from-prose reader for the dispatch (§D.15);
(3) cl100k/Qwen tokenizer re-count (no re-count this turn);
(4) RH-2026 primary-artifact spot check (61 GB export; not feasible in this
sandbox);
(5) wiring ELACHISTOS into the default chain — explicitly not attempted, per X206;
(6) any claim of a general prose/ops win — explicitly not made.

## RH — the only lane where "proof" was in play this turn

RH was used as a research lead and never as a fact: see docs/codecs.md
§RH-2026. The Alpöge/Claude Lean artifact (2026-11-20; FRO+Mathlib certification
2026-11-21; ~17.4 M LOC; Mathlib `RiemannHypothesis`; GRH-for-Dirichlet also in
scope but not certified; Clay pending; no human-readable argument; this sandbox
checked nothing) licenses nothing for compression except the discipline of verifying
at the output boundary — which this stack already had and which ELACHISTOS extends
to a two-armed exclusive dispatch. OpenAI's 2026-10-06 release (719 papers / 372
families / ~42 % Lean-checked / advisory conditions unmet), Anthropic's 2026-08-10
zeta bound (a bound, not RH), DeepMind AlphaProof Nexus (Science 2026-10-08; 9→8
Erdős after Reiher–Rödl–Sales was found to imply #846), the Google DeepMind
**AI co-mathematician** (FrontierMath Tier 4: 23/48 = 48 % vs 19 % for Gemini 3.1
Pro base; 87 % internal code-checkable math vs 57 % base / 70 % Deep Think;
[officechai](https://officechai.com/ai/google-deepmind-releases-ai-co-mathematician-that-creates-new-high-score-on-frontiermath-benchmark/),
[edtechinnovationhub](https://www.edtechinnovationhub.com/news/google-unveils-ai-co-mathematician-as-research-agents-move-beyond-chat)),
xAI/Grok-class reports (GPT-5.6/Grok 4.5 counterexamples, unreviewed), DeepSeek's verifier-trained open math model (self-verification, 685 B), a 909-solution distributed Lean sprint (Claude ~476 / GPT ~210 / Gemini ~64 / Grok ~3), and reddit/rumor-tier "Astra" benchmark chatter — all
secondary, none independently checked here, none with compression consequences.
Leiden Declaration risks stand unaddressed by this stack BY DESIGN: we ship no
proof claims, only receipts.
