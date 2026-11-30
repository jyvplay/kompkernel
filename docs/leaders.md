# Frontier local leaders (X196) — generalized by source role, not by fixture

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
  −101 tokens vs the X200 receipts across six lanes. **Not shipped**: the default
  chain is unchanged and the wiring is not attempted at turn end, because the one
  wiring tried this turn perturbed the euro measurement in an unproven way.
  Treat as measured headroom and as the obvious X207 vehicle — behind the X181
  fail-closed reader with a full 29-lane receipt audit — not as a shipped frontier.
- Frontier stands at **11 962 → 11 783** (X204, −179). RH remains unproven — no
  claim of any AI-proof is made or implied.

## What no leader means

There is **no codec that wins broadly on prose**: prose pays the worst ratio
(1.06–1.30×) because English is already ~1 token/syllable in o200k. Any claim
of a prose breakthrough on this corpus is, at this time, unproven.
