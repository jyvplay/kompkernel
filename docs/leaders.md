# Frontier local leaders (X197) — generalized by source role, not by fixture

One line per category, not one codec. The 29-lane gate (`bench/x202/lanes.txt`)
is the only population measured; "leader" below means *the arm whose message
the tournament emitted as the cheapest byte-exact wire on these lanes* — it is
**not** a global optimum, not a corpus-general ranking, and not a prediction
for other inputs. All numbers are o200k_base one-chat tokens against the raw
source; losses to the empty table are already excluded (every arm ships only
what it can defend).

Raw → frontier (X200 receipts; PROLOGOS X204 adds −179 on top, reported separately below).

## Prose (3 lanes: kb-article, email-thread, llm-answer)

| Leader (mechanism class) | Why it wins here | Loses where |
|---|---|---|
| **Preamble/legend re-pricing arms** (PERIKOPI/ΜΕΤΑΤΑΞΙΣ family, euro core) | prose repetition is phrase-level and sparse; targeted relocation moves the −1..−2 tail | never beats euro-lineage on structured lanes |
| PROSE aggregate 2018→1770 (−248) | largest absolute: email-thread 629→486 (−143); largest relative: 22.7% | prose ceiling is the lowest of the four roles — the wire pays ~1.06–1.30× for English |

Note: `node-help.txt` is ops (CLI --help dump), not prose. `cue-sheet.md` is
OTHER. The prose winners on all three lanes are euro-core arms with one
re-pricing arm on top; nothing euro-independent won a prose lane on this gate.

## Ops / tabular (22 lanes: listings, logs, tables, ps/ls/df/dpkg/apt/vmstat/metrics)

| Leader (mechanism class) | Why it wins here | Loses where |
|---|---|---|
| **Euro-lineage substitution with re-priced seats** (SYNARMOGE/ΣΤΟΙΧΗΔΟΝ/ΒΕΛΤΙΣΤΟΣ/PERIKOPI over the euro core) | repeated identifiers/paths/headers; whitespace already token-merged by o200k | loses on uniform progression tables |
| **Arithmetic-progression elision** (AKOLOUTHIA/KLIMAX_AP `⁺` + euro core, AP frame) | `df-h.txt`, `kubectl-get-pods.txt`, `metrics.tsv`: entire numeric columns constant-step (df-h: rows 3..18 are pure `⁺`) | any non-constant numeric column |
| **Program/maskelision rebuild** (Δ:/`Header n,sep…`/`Body first…` envelopes; ΣΥΝΘΕΣΙΣ dd:dd+chmod folds; ΣΤΉΛΗ absolute offsets) | `prices.csv` (Δ:), `markdown-table.md` (`After ~`), `psql-output.txt` (col=model), `ls-l-real.txt` (ΣΥΝΘΕΣΙΣ), `dpkg-l.txt` (ΣΤΉΛΗ) — cells *predictable by a stated rule* | needs an exact rule; generalizes only to regular tables |
| **STICHOMYTHIA** (column program synthesis) | `cue-sheet.md` 513→101 (−80.3%) — the only OTHER-category lane | loses on irregular tables (psql-output: no uniform delimiter) |
| aggregate 22 332→8 078 (−14 254, −63.8%) | largest absolute: ls-l-real 5194→1310 (−3 884); largest relative: prices.csv −79.7% | 3 lanes (lsblk, uptime-w, free-m) ship identity — no repeats worth an arm |

## Code / structured text (3 lanes: code-ts, json-pkg, unified-diff)

| Leader (mechanism class) | Why it wins here | Loses where |
|---|---|---|
| **Euro-lineage substitution + seat re-pricing** (SYNARMOGE/ΣΤΟΙΧΗΔΟΝ/ΒΕΛΤΙΣΤΟΣ/PERIKOPI) | repeated identifiers/hex/paths; diff hunks | — |
| aggregate 3152→2013 (−1 139, −36.2%) | largest absolute: json-pkg 1152→653 (−499, 43.3% relative) | none on this gate |

## Other (1 lane: cue-sheet)

| Leader | Why | Loses where |
|---|---|---|
| **STICHOMYTHIA program synthesis** | every column is a stated program (1+1·r, `00:00:02@+3s`, `s0|s1|s2|s3*`, `line 0+1*r`) | non-program tables |
| cue-sheet 513→101 (−80.3%) | the only single-lane role — treat as an existence proof, not a category statistic | — |

## PROLOGOS (X204) — the frame arm, additive to all of the above

- 21 of 29 lanes apply; 8 abstain (identity ×3, specialized ×5 by design).
- Corpus: 11 962 → 11 783 (−179, −1.5%). All gains land in the instruction
  frame: euro head −4/lane ×17, before-envelope −3 (llm-answer), KLIMAX_AP
  head+license −36 ×3 (df-h/kubectl/metrics).
- The decode path goes through `akribosParentRead` (X181 bounded incumbent
  reader); the restored message that does not decode to the source ships the
  parent instead. Never worse, by construction — and verified byte-exact on
  all 29 lanes (fresh re-encode equals the X200 receipts by SHA-256).

## X206 — SYLLOGE (registered, empty-handed) and the unshipped AUSTEROS flip lanes

- **SYLLOGE** (`src/lib/omega/sylloge.ts`, registry key `sylloge`, new this turn):
  applies on 6/29 lanes, byte-exact everywhere it fires (receipts
  `bench/x206/receipts/sylloge-all-29.jsonl`): metrics 315, apt-real 2625,
  cue-sheet 169, prices 243, psql 289, markdown 235. Beats the frontier on
  **0/29** — every one of those is looser than the euro + STICHOMYTHIA stack.
  The X206 euro-chain wiring experiment flipped the psql tournament
  deterministically (229 without vs 244 with; cause unproven) and was reverted;
  `tagstack.ts` is byte-identical to the receipts-verified parent.
  The first authored key (54 tokens) was under-specified for a cold reader and was replaced
  with a complete 104-token self-describing key (from-prose Python reader, `bench/x206/reader3.py`,
  reproduces all six applied messages byte-exactly); a descent to a 48-token legible floor ran and was not adopted.
  It is the X196 new codec; it does not satisfy the >10-token-better bar.
- **AUSTEROS** (X71, already registered) measured on this checkout, same-process
  gate, byte-exact: metrics 185 (−12), kubectl-get-pods 263 (−37), df-h (tbl)
  151 (−9), prices 107 (−11), markdown-table 162 (−10), psql-output 207 (−22) —
  −101 tokens vs the X200 receipts across six lanes. **Shipped as an arm in
  X197's ELACHISTOS** where it beats PROLOGOS (kubectl 263 vs 264, prices 107 vs
  118, psql-output 207 vs 229, markdown-table 162 vs 172) and **not shipped** on
  metrics/df-h(tbl), where PROLOGOS is smaller. Still not wired into the default
  TAGSTACK chain (the X206 wiring flip stands).
- Frontier stands at **11 962 → 11 783** (X204, −179). X197 re-verified this in the
  frozen receipts environment (`OMEGA_DET=1 OMEGA_NO_MEMO=1 …`): the fresh
  PROLOGOS-arm re-encode of all 29 lanes reproduced the committed X204 counts
  exactly (zero mismatches; see `bench/x207/receipts/elachistos-all-29.jsonl`,
  `prologosTokens` column). Under the *default* environment the euro/HYLE arms can
  move ± a few tokens (observed: ls-l-real 1306 vs 1310) — comparisons are only
  meaningful inside the frozen receipts environment. RH: on 2026-11-21 the Lean FRO and
  Mathlib Initiative certified a Lean proof of Mathlib's `RiemannHypothesis` made by
  Alpöge with Claude (2026-11-20); human write-up and Clay are pending; no compression
  consequence exists or is claimed — the only transferable lesson is the repo's existing
  fail-closed verify-at-the-boundary discipline, which X197's ELACHISTOS extends with an
  exclusive two-arm dispatch gate.

## ELACHISTOS (X197) — the zero-byte arm mux, and what it does not fix

- Registry key `elachistos` (`src/lib/omega/elachistos.ts`). The wire is
  byte-for-byte one of three already-verified messages (PROLOGOS X204 / AUSTEROS
  X71 / canonical TAGSTACK frontier); **no selector byte, no legend, no bay** —
  selection is measured complete-message token count, tie → PROLOGOS. Decode is
  exclusive and fail-closed with a shipped-message re-check before returning.
- 29/29 byte-exact. Corpus **11 739** (−223 vs the X200 frontier receipts;
  **−44 vs PROLOGOS**). Wins vs PROLOGOS on 4 lanes (kubectl 263, prices 107,
  psql-output 207, markdown-table 162) — all table-family; never worse on any lane.
- **Honest scope, stated plainly**: −44 vs the current stack is real but small,
  and it lands only on the four lanes where the AUSTEROS fold beats PROLOGOS.
  The *mechanism* is general (on any input, the cheaper arm is what fires), but
  the *measured gain on this corpus* is not broad and not prose — it is four
  table-family lanes (one of them a markdown document). The standing predicate
  (a broad prose/ops win on everyday work) remains unmet; anyone reading this
  list for "what to reach for on prose" should stop at PROLOGOS and go no
  further. Treat ELACHISTOS as the never-worse selector, not as a new frontier.
- Not wired into `tagstack.ts` (X206 rule). Speed: no new speed claim; the X74
  memo A/B is measured in `bench/x207/README.md` (repeat encode of an unchanged
  file: 0 ms, byte-identical output).

## PTYCHION (X208) — the fold family is chosen, tighter; nothing else moved

- Registry key `ptychion` (`src/lib/omega/ptychion.ts`). Zero-selector mux over
  four already-verified candidates (PROLOGOS / AUSTEROS / PTYCHION fold / the
  canonical parent); no selector byte; arm rides the result object; exclusive,
  fail-closed dispatch; shipped message re-decoded before return.
- Measured effect on this corpus: the four HYLE-fold lanes tighten by the X208
  pool extension — prices.csv 107→**104**, markdown-table.md 162→**159**,
  psql-output.txt 207→**203**, kubectl-get-pods.txt 263→**252** (−14, −13, −26,
  −12 vs PROLOGOS; each exceeds the −10-token per-lane bar). Corpus totals and the
  audit receipts are in `bench/x208/receipts/ptychion-all-29.jsonl` and in
  docs/codecs.md §X208; the audit re-verifies byte-exactness per lane and its
  own dispatch round trip per lane (expected refusal recorded on the five
  parent-passthrough lanes).
- **No lane changes hands and no new lane flips to the fold family.** Prose pays
  what it pays (kb-article, llm-answer, email-thread, code lanes: unchanged,
  byte-for-byte). The AP-progression lanes (df-h, metrics.tsv), euro-head lanes
  and the identity lanes ship exactly the X197 bytes.
- **Generalized leaders list, refreshed** (the task-mandated categorization; the
  population is the same 29 lanes and the names mean the same thing as above):
  - **Prose (kb-article, email-thread, llm-answer):** no movement; no codec of
    this turn improves prose; the euro-lineage arms remain the leaders.
  - **Ops / tabular — tables with exact generated columns:** PTYCHION fold leads
    (prices, markdown-table, psql-output, kubectl-get-pods) — strictly tighter
    contracts under the same fold semantics.
  - **Ops / tabular — AP-progression and listing lanes:** AKOLOUTHIA/KLIMAX_AP
    with the euro frame; unchanged bytes.
  - **Ops / tabular — euro-head log/ps/ls lanes:** euro-lineage arms; unchanged.
  - **Code (code-ts, json-pkg, unified-diff):** euro-lineage; unchanged bytes.
  - **Other (cue-sheet):** STICHOMYTHIA lineage; unchanged.
  - **Identity lanes (lsblk, uptime-w, free-m):** canonical parent ships; unchanged.
- **Honest scope, stated plainly:** the fold-family tightening is real but small
  (−65 tokens on four lanes vs PROLOGOS; −21 vs the merged ELACHISTOS, in
  total; corpus 11 718 tokens per the 2026-12-01 audit receipts,
  `bench/x208/receipts/ptychion-all-29.jsonl`), all confined to the HYLE fold family and none of it
  prose. The standing predicate (a broad everyday prose/ops win as the merged
  artifact) remains unmet; the list above is a map of who leads, not a win
  announcement. Not wired into the default chain; no speed gain claimed.

## DIARTHROSIS (X211) — outer structural articulation over SYSTOLE

- Registry key `diarthrosis` (`src/lib/omega/diarthrosis.ts`). Wraps X210
  `SYSTOLE` (`11 330` tokens across the 29-lane corpus) with three general,
  domain-free lossless outer pre-articulation arms (`tabular`, `json-indent`,
  `diff-hdr`) verified by `bench/x211/verify.ts` and independent from-spec
  reader `bench/x211/reader7.ts`:
  - Corpus: **11 962 (X200) → 11 330 (X210) → 10 977 (X211)** (**−353 vs X210**,
    **−985 vs X200**; **29/29 exact, 0 regressions, 0 failures**).
  - **8 lanes strictly beaten vs X210**: `ls-l-real` 1310→**1106** (−204, also
    turning the unreadable X117 tape passthrough into an independently
    decodable euro wire), `findmnt` 376→**342** (−34), `ps-aux-real` 971→**938**
    (−33), `json-pkg` 644→**618** (−26), `dpkg-l` 614→**594** (−20),
    `unified-diff` 402→**384** (−18), `ps-ef` 287→**274** (−13), `tbl/df-h`
    111→**106** (−5).
  - Per-domain Δ vs X210: **ops −309**, **other −44**, **prose 0** (`1743`).
  - Generalizes to unseen holdouts (`bench/x211/receipts/unseen-holdouts.txt`,
    9/9 exact, 0 regressions, `ps-eo-cpu.txt` 365→**357**, −8).
  - `tagstack.ts` and `systole.ts` untouched; no prose win claimed. See
    `docs/x211-formal-brief.md` and `bench/x211/receipts/diarthrosis-all-29.jsonl`.

## SYSTASIS (X212) — algebraic & structural composition over DIARTHROSIS

- Registry key `systasis` (`src/lib/omega/systasis.ts`). Wraps X211
  `DIARTHROSIS` (`10 977` tokens across the 29-lane corpus) with four general,
  domain-free lossless arms (`alg-table`, `tabular-ditto`, `diff-hunk`,
  `quote-run`) verified by `bench/x212/verify.ts` and independent from-spec
  reader `bench/x212/reader8.ts`:
  - Corpus: **11 962 (X200) → 11 330 (X210) → 10 977 (X211) → 10 722 (X212)**
    (**−255 vs X211**, **−608 vs X210**, **−1 240 vs X200**; **29/29 exact,
    0 regressions, 0 failures**).
  - **9 lanes strictly beaten vs X211**: `ls-l-real` 1106→**1000** (−106),
    `metrics.tsv` 149→**92** (−57), `tbl/df-h` 106→**83** (−23),
    `kubectl-get-pods` 140→**118** (−22), `psql-output` 139→**119** (−20),
    `prices.csv` 76→**66** (−10), `markdown-table` 131→**122** (−9),
    `unified-diff` 384→**378** (−6), `email-thread` 477→**475** (−2).
  - Per-domain Δ vs X211: **prose −2** (`1741`), **ops −151** (`6585`),
    **other −102** (`2396`).
  - Unseen holdouts (`bench/x212/receipts/unseen-holdouts.txt`, 9/9 exact,
    0 regressions; plus synthetic `alg-table` `179 -> 50`, `cl100k_base` smoke,
    4/4 fail-closed malformed tests).
  - `tagstack.ts`, `systole.ts`, and `diarthrosis.ts` emitted bytes untouched;
    no broad prose breakthrough claimed. See `docs/x212-formal-brief.md` and
    `bench/x212/receipts/systasis-all-29.jsonl`.

## What no leader means

There is **no codec that wins broadly on prose**: prose pays the worst ratio
(1.06–1.30×) because English is already ~1 token/syllable in o200k. Any claim
of a prose breakthrough on this corpus is, at this time, unproven.
