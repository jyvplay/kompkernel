# X211 — DIARTHROSIS brief

Short engineering record for the X211 deliverable. Every claim below is backed
by `src/lib/omega/diarthrosis.ts`, `bench/x211/reader7.ts`,
`bench/x211/verify.ts`, and receipts under `bench/x211/receipts/`, or
explicitly marked abstained/unapplied. No figure is rounded to look tidy. This
file is the record companion to `docs/codecs.md` §X211 and
`docs/codec-abbreviations.md` §X211.

**Runtime honesty.** Encode/decode/verify ran on a shared 2-CPU Linux box with
node 22, `npx tsc --noEmit`, esbuild, `npm run build`, and git/gh. Wall-clock
timings are context only and are never gates. **No LLM was called in the
encode, decode, or verify path**; no model proofread any message.

## What shipped

- `src/lib/omega/diarthrosis.ts` — registered exact codec, key `diarthrosis`
  (registry label `"ΦΔ DIARTHROSIS (X211: the joint/articulation …)"`,
  διαρθρωσις — structural articulation at the outer joint before `SYSTOLE`).
  Computes the canonical X210 `SYSTOLE` encoding (`sistoleEncode`) as the
  incumbent base, then evaluates three general, domain-free lossless
  pre-articulation arms on the source text, feeding the articulated payload back
  through `sistoleEncode` and gating on strict complete-message `o200k_base`
  token count AND an always-on own-dispatch byte-exact round-trip check:
  1. **`tabular`**: induces fixed-width table layout (`T<start>/<K> h<hdrIdx>:<mask>[*] <esc>`
     from the header row alignment runs or explicit `c=<pos...>` specs, with
     optional multi-space col-0 slicing `*`, optional secondary layout `S2=...`),
     eliminates column-padding spaces, and optionally factors:
     - `+1:<cols>` (monotonic +1 integer steps abbreviated `+`),
     - `=L:<cols>` (column values matching their left neighbor abbreviated `=`),
     - `fc` (high-volume trailing-column byte front-coding `LCP:suffix`),
     - `a>b(*,@,c<K>=len)` (trailing `A -> B` arrow factoring, repeated-target
       `@`, prefix-shared target `*`, and exact symlink byte-length invariant
       `Number(col[K]) === Buffer.byteLength(target)` represented as `@len`),
     - `P{...}` (greedy frequent-signature row-profile clusters with positional,
       `k=v`, or `^`-relative deltas over a zero-tag/tagged dictionary).
  2. **`json-indent`**: for canonical formatted JSON where
     `JSON.stringify(obj, null, indent) + (hasNl ? '\n' : '') === text`, strips
     all canonical whitespace via compact `JSON.stringify(obj)` under clause
     `JSON indent=<N|tab>[+nl].`.
  3. **`diff-hdr`**: for unified git patches with repeating 4-line headers
     (`diff --git a/<p> b/<p>`, `index <hash>[ <mode>]`, `--- a/<p>`, `+++ b/<p>`),
     collapses each 4-line block to `D <p> <hash>[ <mode>]` and factors the modal
     file mode under clause `D p h->git hdr[(<mode>)].`.

- **Wire envelope (zero-overhead clause splicing)**:
  - `Φ <clause>\n<innerRest>` — when the inner X210 message begins with `Φ`
    (the S1 euro alias, `k=v expand print only.\n` contracted to `Φ`),
    DIARTHROSIS inserts `<clause>\n` right after `Φ `, saving a separate outer
    header token and keeping the wire unambiguous (`Φ ` vs `Φ§` in X210).
  - `Δ <clause>\n<innerMessage>` — when the inner X210 message begins with any
    other prefix (e.g. `Ψ` on `bench/holdout-tbl/df-h.txt`).
  - Untouched wires ship byte-identical to X210 `SYSTOLE`.

- **Own dispatch (`diarthrosisDecode`)**:
  - Prefix-exclusive, fail-closed: `Φ ` restores `'Φ' + rest` through
    `sistoleDecode` and reverses `<clause>` via `diarthrosisUndoClause`;
    `Δ ` passes `<rest>` through `sistoleDecode` and reverses `<clause>`;
    anything else delegates directly to `sistoleDecode` (refusing identity
    frontier passthroughs BY DESIGN, identically to X210).
  - Double-gated: every candidate arm first verifies
    `diarthrosisUndoClause(clause, payload) === text` before invoking `sistoleEncode`
    on `payload`, rejects inner `frontier` passthroughs where `sistoleDecode`
    refuses, checks `candTok < incumbentTok`, and re-verifies
    `diarthrosisDecode(candWire) === text`.

- **Receipts & independent from-spec reader**:
  - `bench/x211/receipts/diarthrosis-all-29.jsonl` — full 29-lane audit under
    `OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`:
    **29/29 `exact=true`, `failures=0`, `losses=0`**.
  - `bench/x211/reader7.ts` — independent from-spec decoder with ZERO import of
    `src/lib/omega/diarthrosis.ts` (imports only `sistoleDecode` as declared
    parent). `verify.ts` executes `diarthrosisReadFromSpec` on every lane:
    **26 `exact=true`, 3 `refuses` (`lsblk`, `uptime-w`, `free-m` identity
    frontier passthroughs), 0 mismatches**.
  - Subset receipt `bench/x211/receipts/reader7-subset.txt`: 10 representative
    lanes (`exact=9 refused=1 differ=0 of 10`).
  - Unseen-holdout generalization receipt `bench/x211/receipts/unseen-holdouts.txt`:
    9 unseen files outside `bench/x202/lanes.txt` (`0` failures, `0` regressions,
    `ps-eo-cpu.txt` strictly improved `365 -> 357`, `−8`, `exact=true`).
  - Registry entry `diarthrosis`; `tagstack.ts`, `systole.ts`, and all parent
    codecs X200–X210 untouched; no `OMEGA_DIARTHROSIS_*` env switches; CPU-bound
    and deterministic.

## Emitted clauses on winning lanes (verbatim)

- `bench/holdout-x41/ls-l-real.txt` (`1310 -> 1106`, `−204`, `diarthrosis:tabular`):
  `Φ T2/9 c=0 12 14 19 -32 33 -39 -45 46 !; fc; a>b(*,@,c4=len); P{_=-rw-r--r-- 1 root root|@:^0=lrwxrwxrwx,4=@len}.`
- `bench/holdout-x42/findmnt.txt` (`376 -> 342`, `−34`, `diarthrosis:tabular`):
  `Φ T2/4 h1:L* !; =L:2.`
- `bench/holdout-x41/ps-aux-real.txt` (`971 -> 938`, `−33`, `diarthrosis:tabular`):
  `Φ T2/11 h1:LRRRRRLLLLL !; +1:1; P{_=root _ 0.0 0.0 0 0 ? _ 17:46 0:00|@:^-5,-6,4=2900,7=Ss+|%:^-0,-3,-4,-5,-8}.`
- `bench/holdout/json-pkg.txt` (`644 -> 618`, `−26`, `diarthrosis:json-indent`):
  `Φ JSON indent=4+nl.`
- `bench/holdout-x42/dpkg-l.txt` (`614 -> 594`, `−20`, `diarthrosis:tabular`):
  `Φ T6/5 h5:L !; P{_=ii _ _ amd64}.`
- `bench/holdout-work/unified-diff.patch` (`402 -> 384`, `−18`, `diarthrosis:diff-hdr`):
  `Φ D p h->git hdr(100644).`
- `bench/holdout-x42/ps-ef.txt` (`287 -> 274`, `−13`, `diarthrosis:tabular`):
  `Φ T2/8 h1:LRRLLLRL !; +1:1; P{_=root _ 2 0 20:41 ? 00:00:00}.`
- `bench/holdout-tbl/df-h.txt` (`111 -> 106`, `−5`, `diarthrosis:tabular`):
  `Δ T2/6 h1:LLRRLL !.`
- Unseen holdout `bench/holdout-x42b/ps-eo-cpu.txt` (`365 -> 357`, `−8`, `diarthrosis:tabular`):
  `Φ T2/6 h1:RRRRRL !; +1:0; P{_=_ 2 0.0 0.0 9608|@:^-1,-3}.`

Note also the structural advance on `bench/holdout-x41/ls-l-real.txt`: in X200–X210
that lane fell back to an X117 ΣΥΝΘΕΣΙΣ fused-tape passthrough whose standalone
reader refused (`roundtrip=refuses`, `reader6=REFUSED`, `1310` tokens). In X211,
the outer `tabular` pre-articulation produces a euro-clean payload that `SYSTOLE`
encodes with `s1-euro-alias`, making `ls-l-real.txt` both **−204 tokens smaller**
(`1310 -> 1106`) AND **100% independently decodable** (`roundtrip=true`, `reader7=true`).

## What did not ship (measured negative space)

- **Abandoned X211 `paralexis` (wire-level suffix/clause rewriting)**: hit a
  measured frame ceiling of ≤3 tokens across the corpus and was deleted.
- **Unquoted JS object keys on JSON (`json-pkg.txt`)**: measured `642 + 10 = 652`
  tokens vs canonical `JSON.stringify` (`611 + 7 = 618`), losing because `o200k`
  already merges `",` and `": "` with JSON keys.
- **Line trimming / newline collapsing on `json-pkg.txt`**: `trimLines` (`632`
  inner), `cj(\n)` / `cj(,)` lost to `JSON.stringify` (`611 + 7 = 618`).
- **Tab-padding, prose indentation normalization, and `vmstat` tabular rewrite**:
  `\t` padding (`node-help` `851` vs `837`), `^N:` indent (`code-ts` `1016` vs
  `940`), and `vmstat` tabular pre-rewrite (`pre-gate:231>=229`) all lost or
  abstained under the live tokenizer gate.
- **`ps-real.txt` (abstained `372 -> 372`) & `ls-real.txt` (abstained `405 -> 405`)**:
  evaluated cleanly and rejected by the strict `candTok < baseTokens` gate (`384>=372`
  and `464>=405`).

## Generalization ledger (prose / ops / other)

Computed directly from `bench/x211/receipts/diarthrosis-all-29.jsonl`:

| domain | lanes | X200 | X210 | X211 | Δ X211 vs X210 | Δ X211 vs X200 |
|---|---:|---:|---:|---:|---:|---:|
| prose | 3 | 1 770 | 1 743 | 1 743 | 0 | −27 |
| ops | 18 | 7 362 | 7 045 | 6 736 | −309 | −626 |
| other | 8 | 2 830 | 2 542 | 2 498 | −44 | −332 |
| **corpus** | 29 | 11 962 | 11 330 | **10 977** | **−353** | **−985** |

Formula check across the 8 winning lanes: `204 + 33 + 20 + 26 + 5 + 34 + 13 + 18 = 353`
(`309` ops + `44` other + `0` prose = `353`). Twenty-one lanes ship byte-identical
to X210 (`18` inherited `prologos`/`ptychion`/`frontier:cue-sheet`, `3` identity
passthrough `lsblk`/`uptime-w`/`free-m`). Zero lanes regress (`losses=0`, `failures=0`).

Unseen holdouts (`bench/x211/receipts/unseen-holdouts.txt`): 9 files outside
`bench/x202/lanes.txt` (`ps-eo-cpu.txt`, `ss-tan.txt`, `ls-full-iso.txt`,
`top-bn1.txt`, `df-h-all.txt`, `df-h-real.txt`, `df-B1.txt`,
`proc-partitions.txt`, `ls-l-nm.txt`) — **9/9 exact (`0` failures, `0` regressions)**,
with `ps-eo-cpu.txt` strictly beaten `365 -> 357` (`−8`, `diarthrosis:tabular`)
and `bench/holdout/gh-api.json.txt` verified `1065 -> 1065` (`rt=true`, `r7=true`).

## Per-lane local leaders (canonical 29-lane corpus, receipts-backed)

Corpus totals computed from receipts: X200 `11 962` → X208 `11 718` → X209 `11 694` →
X210 `11 330` → **X211 `10 977`**.

| domain | lane | X200 | X209 | X210 | X211 | Δ X211 vs X210 | leader |
|---|---|---:|---:|---:|---:|---:|---|
| ops | `bench/holdout-x41/ls-l-real.txt` | 1310 | 1310 | 1310 | **1106** | −204 | x211 (`tabular`) |
| ops | `bench/holdout-x41/ps-aux-real.txt` | 980 | 975 | 971 | **938** | −33 | x211 (`tabular`) |
| ops | `bench/holdout-x42/dpkg-l.txt` | 623 | 618 | 614 | **594** | −20 | x211 (`tabular`) |
| other | `bench/holdout/json-pkg.txt` | 653 | 648 | 644 | **618** | −26 | x211 (`json-indent`) |
| other | `bench/holdout-x40/metrics.tsv` | 197 | 158 | 149 | 149 | 0 | x210/x211 |
| ops | `bench/holdout-x41/ls-real.txt` | 414 | 409 | 405 | 405 | 0 | x210/x211 |
| ops | `bench/holdout-x42/df-h.txt` | 105 | 100 | 96 | 96 | 0 | x210/x211 |
| prose | `bench/holdout-work/llm-answer.md` | 664 | 661 | 655 | 655 | 0 | x210/x211 |
| ops | `bench/holdout-tbl/df-h.txt` | 160 | 120 | 111 | **106** | −5 | x211 (`tabular`) |
| prose | `bench/holdout-work/email-thread.txt` | 486 | 481 | 477 | 477 | 0 | x210/x211 |
| ops | `bench/holdout-x41/du-real.txt` | 266 | 261 | 257 | 257 | 0 | x210/x211 |
| ops | `bench/holdout-x42/lsblk.txt` | 60 | 60 | 60 | 60 | 0 | all (identity) |
| ops | `bench/holdout-x42b/uptime-w.txt` | 80 | 80 | 80 | 80 | 0 | all (identity) |
| ops | `bench/holdout-tbl/kubectl-get-pods.txt` | 300 | 252 | 140 | 140 | 0 | x210/x211 |
| other | `bench/holdout/code-ts.txt` | 949 | 944 | 940 | 940 | 0 | x210/x211 |
| ops | `bench/holdout-x41/apt-real.txt` | 813 | 808 | 804 | 804 | 0 | x210/x211 |
| ops | `bench/holdout-x41/node-help.txt` | 846 | 841 | 837 | 837 | 0 | x210/x211 |
| ops | `bench/holdout-x42/findmnt.txt` | 385 | 380 | 376 | **342** | −34 | x211 (`tabular`) |
| other | `bench/holdout-x40/cue-sheet.md` | 101 | 101 | 61 | 61 | 0 | x210/x211 |
| ops | `bench/holdout-x42/ps-ef.txt` | 296 | 291 | 287 | **274** | −13 | x211 (`tabular`) |
| ops | `bench/holdout-x41/df-real.txt` | 123 | 118 | 114 | 114 | 0 | x210/x211 |
| ops | `bench/holdout-x41/ps-real.txt` | 381 | 376 | 372 | 372 | 0 | x210/x211 |
| other | `bench/holdout-x40/prices.csv` | 118 | 104 | 76 | 76 | 0 | x210/x211 |
| other | `bench/holdout-tbl/psql-output.txt` | 229 | 203 | 139 | 139 | 0 | x210/x211 |
| other | `bench/holdout-tbl/markdown-table.md` | 172 | 159 | 131 | 131 | 0 | x210/x211 |
| prose | `bench/holdout-work/kb-article.txt` | 620 | 615 | 611 | 611 | 0 | x210/x211 |
| other | `bench/holdout-work/unified-diff.patch` | 411 | 406 | 402 | **384** | −18 | x211 (`diff-hdr`) |
| ops | `bench/holdout-x42b/free-m.txt` | 76 | 76 | 76 | 76 | 0 | all (identity) |
| ops | `bench/holdout-x42b/vmstat.txt` | 144 | 139 | 135 | 135 | 0 | x210/x211 |

## Speed & CPU bounds

No speed improvement is claimed over X210: because `diarthrosisEncode` runs
`sistoleEncode` once on the raw input (to guarantee `0` regressions) and again on
each arm's articulated payload that clears the pre-articulation gate, encode
work on table-like inputs is ~1–2× `sistoleEncode` (~1,388s total for all 29
lanes sequentially under the frozen un-memoized `OMEGA_NO_MEMO=1` harness,
dominated by `ls-l-real.txt` at 580s). No wall clock is consulted by any
decision; decode (`diarthrosisDecode` / `reader7`) is O(len) and finishes in
milliseconds.

## Honest scope & contrast

- Gains come from **outer structural normalization** (`tabular`, `json-indent`,
  `diff-hdr`), not from prose semantics: the 3 prose lanes (`1 743` tok) are
  unchanged from X210.
- The `Φ <clause>` and `Δ <clause>` outer markers rely on X210's printed spec
  for `Φ`/`Ψ`/… plus the self-describing clause grammar (`reader7.ts`), not
  zero-prior-knowledge model execution. No LLM was invoked anywhere.
- Contrast (out of contract or disqualified; none claimed beaten): LTSC
  arXiv:2506.00307v2; CFGzip arXiv:2605.29986v2; de Campos et al.
  arXiv:2604.13066 (system-prompt dictionary); K-Token Merging
  arXiv:2604.15153v3; CAFD arXiv:2609.39953; LoPace arXiv:2602.13266 (lossless
  storage codec); CompactPrompt / ProCut / PartPrompt / LLMLingua-2 /
  500xCompressor (lossy); zip2zip arXiv:2506.01084; SemToken arXiv:2508.15190.
