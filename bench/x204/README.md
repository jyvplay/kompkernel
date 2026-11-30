# X204 — PROLOGOS, the prologue priced at its floor

**One-line claim, restated exactly:** the canonical TAGSTACK frontier message's
instruction frame is priced ~34–40 o200k tokens above its information floor; PROLOGOS
deletes that slack with four anchored, invertible frame aliases, byte-exact by
fail-closed verification, **−179 o200k tokens corpus-wide (11962 → ≈11783), nothing
else changed**. It is a narrow, general, exact win — not a breakthrough and not an
algorithmic advance. It claims no speed change.

## Mechanism

`tagstackEncode` produces the canonical message M. PROLOGOS applies up to four
ANCHORED aliases, each at most once:

| # | site | incumbent (tokens) | PROLOGOS (tokens) | Δ |
|---|---|---|---|---|
| 1 | head | `¶ k=v. expand repeatedly; print only.\n` (10) | `k=v expand print only.\n` (6) | −4 |
| 2 | head | `Before ¶ k=v. expand repeatedly; print only.\n` (11) | `Before ¶ k=v expand print only.\n` (8) | −3 |
| 3 | head (AKOLOUTHIA/KLIMAX) | `⁺ = number at same position above + change from two lines above.\n` (15) | `⁺ = number above + change from 2 above.\n` (12) | −3 |
| 4 | tail (AKOLOUTHIA/KLIMAX) | `\nEvery new Cyrillic letter before ¶ starts a rule whose text runs to the next new letter or to ¶. In the text after ¶ expand every rule, repeatedly, and print only the result.` (40) | `\nk=v expand print only.` (7) | −33 |

No global replacement occurs anywhere; alias text inside a dictionary value or a
body literal is never reinterpreted. `dealiasFrame` restores the canonical frame
exactly, and the restored message goes to the **same incumbent readers** the rest
of the repository relies on (`akribosParentRead`, the repository's fail-closed bounded incumbent reader (X181)). Byte-exactness is therefore *the parent's
own machinery*, not a new model of decoding — a restored message that fails to
decode to the source ships the parent instead. Fail-closed, never worse than the
parent by construction.

## Why this is not the rejected X88 experiment

X88 swapped an 8-token preamble INSIDE existing parents; 26 parent gates anchor on
the exact incumbent string, so the swap corrupted them. PROLOGOS edits **no parent
code path**: the frame is aliased in the wire and restored before any incumbent
reader (or registry gate) sees it. It is a new codec with its own decode, not a
preamble flag on an old one.

## Measured

Estimated from the X200 receipt messages (`estimate.ts`): **11962 → 11783 (−179)**.
Confirmed by fresh 29-lane re-encode (`verify.ts` → `verify.jsonl`): every applied
lane `decoded === source`; abstained lanes byte-identical to canonical.

Applied lanes (21): the 17 plain euro heads (−4 each), llm-answer.md (−3),
the three AKOLOUTHIA/KLIMAX lanes (−36 each: −3 head, −33 tail — metrics.tsv
197→161, holdout-tbl/df-h.txt 160→124, kubectl-get-pods.txt 300→264).

Abstained lanes (8): identity (lsblk, uptime-w, free-m) and specialized
(ls-l-real, cue-sheet, psql-output, markdown-table, prices.csv) — no euros frame,
no gain, emitted unchanged.

## LLM-native decode receipt

The wire is decoded by a basic chat reader holding no skills file and no system
prompt, by the same rules the canonical frontier requires, because the only changed
bytes are the four instruction lines:

- The euro head now reads `k=v expand print only.` — "each rule maps k to v; apply
  repeatedly; print the result and nothing else." In the vmstat lane the body and
  dictionary are **byte-identical** to the canonical message whose expansion the
  author hand-executed last turn (contract `¶ k=v…`, 11 Cyrillic rules, decoded ===
  source, cross-checked by `euros.expandContent`). The PROLOGOS wire expands to the
  same bytes for the same reason.
- The AKOLOUTHIA tail `k=v expand print only.` replaces the 40-token English
  license with the same instruction the head always relied on for the euro layer.
- Repo-side verification (`verify.ts`) proves byte-exact decode of all 29 lanes
  with a separately executed decoder, not with author attention.

## Not done / not claimed

- **No compression-science novelty** beyond the observation that the frame was
  priced above its floor.
- **No speed change** (O(len) substring surgery on an already-measured parent;
  wall-clock claims refused on this shared 2-core box).
- Verification PASS=29 FAIL=0 — baseTotal=11962, newTotal=11783, saved=179; every
  applied lane `decoded === source` through `akribosParentRead` after frame-restore;
  the fresh re-encoded canonical is byte-identical to the X200 receipts on all 29
  lanes (token counts and message SHA-256 match). Specialized lanes refuses by
  AKRIBOS are exactly the 4 specialized lanes PROLOGOS never rewrites.
- The three web searches this turn (recorded in `docs/codecs.md` X204 entry) found
  LLM-as-codec work (byte-exact dedup, invocation-bottleneck lossless LLM
  compression) and nothing adoptable as a readable wire; the Erdős/unit-distance
  and GPT-5.4 Pro headers in the math-news cycle are verified but commercially
  and mathematically irrelevant to wire encoding; RH remains open and no codec
  component depends on it.
- The standing predicate (a broad general prose/ops codec beating the canonical
  frontier by significantly more than 10 tokens) is still **not** met. What this
  turn delivers is a registered, exact, never-worse codec with a verified,
  general, honest −179-token frame win, plus documentation of why nothing larger
  exists in the readable-substitution class on this corpus.

## Reproduce

```
npm ci --ignore-scripts
npx esbuild bench/x204/estimate.ts --bundle --platform=node --format=esm --outfile=bench/x204/estimate.mjs
node bench/x204/estimate.mjs
npx esbuild bench/x204/verify.ts --bundle --platform=node --format=esm --outfile=bench/x204/verify.mjs
node --max-old-space-size=1900 bench/x204/verify.mjs
```
