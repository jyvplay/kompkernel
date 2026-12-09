# X212 — SYSTASIS brief

Short engineering record for the X212 deliverable. Every claim below is backed
by `src/lib/omega/systasis.ts`, `bench/x212/reader8.ts`,
`bench/x212/verify.ts`, and receipts under `bench/x212/receipts/`, or
explicitly marked abstained/rejected. No figure is rounded to look tidy. This
file is the record companion to `docs/codecs.md` §X212 and
`docs/codec-abbreviations.md` §X212.

**Runtime honesty.** Encode/decode/verify ran on a shared 2-CPU Linux box with
node 22, `npx tsc --noEmit --incremental false`, esbuild, `npm run build`, and
git/gh. Wall-clock timings are context only and are never gates. **No LLM was
called in the encode, decode, or verify path**; no model proofread any message.

## What shipped

- `src/lib/omega/systasis.ts` — registered exact codec, key `systasis`
  (registry label `"ΦΣ SYSTASIS (X212: composition …)"`, σύστασις — putting
  together into an ordered structure). Evaluates the canonical X211
  `DIARTHROSIS` encoding (`diarthrosisEncode`) as the incumbent base, then
  evaluates four general, domain-free lossless arms gated strictly on complete
  `o200k_base` message tokens AND an always-on own-dispatch byte-exact
  round-trip gate (`systasisDecode`):
  1. **`alg-table` (`Φ G<h>/<N><sep>...`)**: data-driven algebraic table
     synthesizer for delimited (`\t`, `,`, `|`) and fixed-width aligned (`_`)
     tables. Learns header alignment masks (`h<idx>:<mask>`) or alignment vectors
     (`A<pos,...>`), constant columns (`c=v`, grouped `0,6=`), run-length
     cycles (`#v0,v1*k`), `HH:MM:SS` time steps (`@HH:MM:SS+Ks`), and multi-slot
     affine / fixed-point decimal / modular / zero-padded / single-letter
     templates (`{A+B[zW][%M]}`, `{cX%M}`), keeping non-synthesized literal
     columns and trailers verbatim in the body (`+0` repeats header line 0;
     `-nl` marks inputs without trailing newline). Replaces 29–113-token
     BRACHYS/STICHOMYTHIA English contracts and trailing empty newlines with a
     compact, self-describing `Φ G` wire.
  2. **`tabular-ditto` (`T...; d<lo>-<hi>(<tags>)`)**: extends X211 `tabular`
     with contiguous consecutive-row column-span ditto omission over non-constant
     columns (omitting matching spans across consecutive rows via compact row-start
     tags) before `sistoleEncode`, dropping `ls-l-real` from `1106` to `1000`
     (`−106` tokens).
  3. **`diff-hunk` (`D p h->git hdr[(<mode>)]; H.`)**: extends `diff-hdr` with
     reversible `@@ -a,b +c,d @@` hunk line-number offset delta encoding
     (`@@ a (c-a) b[,d]`) under `; H.` (`unified-diff` `384 -> 378`, `−6`).
  4. **`quote-run` (`Q>: Qn="> "*n.`)**: run-length collapses consecutive `> `
     quote-depth prefixes via `Q<depth>` depth-change lines (`email-thread`
     `477 -> 475`, `−2`).

- **Exact `PRETOK` chunk-segment delta acceleration** (zero semantic change):
  - `src/lib/omega/bpe.ts` exports `pretokChunks` and fuses `countLongRaw`'s
    two passes over `cs` into a single loop.
  - `src/lib/omega/metathesis.ts` (`relayoutGlyphs`) and `src/lib/omega/stoichedon.ts`
    (`tryGlyph`) partition the wire at `PRETOK`-invariant letter-merged segment
    boundaries and re-score only segments touched by the swapped/reassigned
    glyphs, verifying exact `countTokens` before admission.
  - `src/lib/omega/metataxis.ts` splits off immutable `body` suffix tokens past
    the first safe `PRETOK` newline boundary (`bodyHead` + `bodyRest`).
  - Verified bit-identical to X211 across all 29 canonical lanes
    (`diarthrosisTokens` matches `bench/x211/receipts/diarthrosis-all-29.jsonl`
    on 29/29 lanes; `ls-l-real.txt` total wall time dropped `580.3s -> 516.9s`
    even including the extra `tabular-ditto` pass).

- **Wire envelopes & fail-closed dispatch (`systasisDecode`)**:
  - `Φ G<clause>\n<body>`: direct self-contained algebraic wire (`decodeAlgClause`,
    prefix-disjoint from `Φ§` and `Φ T/JSON/D`).
  - `Φ <clause>\n<rest>`: restores `'Φ' + rest` via `sistoleDecode`, then
    undoes `<clause>` (or delegates to `diarthrosisDecode`).
  - `Δ <clause>\n<rest>`: restores `<rest>` via `sistoleDecode`, then undoes
    `<clause>` (or delegates to `diarthrosisDecode`).
  - Untouched wires delegate directly to `diarthrosisDecode` (refusing identity
    frontier passthroughs `lsblk`, `uptime-w`, `free-m` identically to X210/X211).

- **Receipts & independent from-spec reader**:
  - `bench/x212/receipts/systasis-all-29.jsonl` — full 29-lane audit under
    `OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1`:
    **29/29 `exact=true`, `failures=0`, `losses=0`**.
  - `bench/x212/reader8.ts` — independent from-spec decoder with ZERO import of
    `src/lib/omega/systasis.ts` (imports only `sistoleDecode` and
    `diarthrosisDecode` as declared parents). `verify.ts` executes
    `systasisReadFromSpec` on every lane: **26 `exact=true`, 3 `refuses`
    (`lsblk`, `uptime-w`, `free-m`), 0 mismatches**.
  - Subset receipt `bench/x212/receipts/reader8-subset.txt`: 10 representative
    lanes (`exact=9 refused=1 differ=0 of 10`).
  - Unseen-holdout generalization receipt `bench/x212/receipts/unseen-holdouts.txt`:
    9 unseen files outside `bench/x202/lanes.txt` (`9/9 exact`, `0` regressions),
    plus synthetic `alg-table` (`179 -> 50`, `exact=true`), `cl100k_base` smoke
    (`51`, `exact=true`), and fail-closed malformed wire tests (`4/4` refused by
    both `systasisDecode` and `systasisReadFromSpec`).

## Corpus summary & winning clauses (verbatim)

| metric | X200 | X210 | X211 | X212 | Δ X212 vs X211 | Δ X212 vs X200 |
|---|---:|---:|---:|---:|---:|---:|
| Prose (`3` lanes) | 1770 | 1743 | 1743 | **1741** | −2 | −29 |
| Ops (`18` lanes) | 7362 | 7045 | 6736 | **6585** | −151 | −777 |
| Other (`8` lanes) | 2830 | 2542 | 2498 | **2396** | −102 | −434 |
| **Total (`29` lanes)** | **11 962** | **11 330** | **10 977** | **10 722** | **−255** | **−1 240** |

Winning X212 lanes (`9` strict wins vs X211, `0` regressions):
- `bench/holdout-x41/ls-l-real.txt` (`1106 -> 1000`, `−106`, `systasis:tabular-ditto`):
  `Φ T2/9 c=0 12 14 19 -32 33 -39 -45 46 !; d5-7(%,^,&); fc; a>b(*,@,c4=len); P{_=-rw-r--r-- 1 root root|@:^0=lrwxrwxrwx,4=@len}.`
- `bench/holdout-x40/metrics.tsv` (`149 -> 92`, `−57`, `systasis:alg-table`):
  `Φ G1/24\t 0=2026-10-24T00:{0+1z2}:00Z;1=nvme0n{0+1%3};2={100+3}.{0+1%10};3={250+2}.0;4=0.{0+1%7};5=#down,up*4.`
- `bench/holdout-tbl/df-h.txt` (`106 -> 83`, `−23`, `systasis:alg-table`):
  `Φ G1/18_ A0,17,-27,-33,35 0=/dev/nvme0n1p{0+1};1={100+37}G;2={40+11}G;3={50+9}G;4={30+3}% /mnt/vol{0+1}.`
- `bench/holdout-tbl/kubectl-get-pods.txt` (`140 -> 118`, `−22`, `systasis:alg-table`):
  `Φ G1/22_ h0:L 0=api-server-7d9f8b{0+1z2}-{ca%5}{0+3z4};1=1/1;2=#Running*2,Pending;3={0+1%4};4={2+1}d{0+1}h;5=10.244.{0+1%8}.{0+11};6=node-{0+1%5}.cluster.internal.`
- `bench/holdout-tbl/psql-output.txt` (`139 -> 119`, `−20`, `systasis:alg-table`):
  `Φ G3/24| 0,6=;1= {10+1} ;2= user_{0+1z4}    ;3= 2026-{1+1%12z2}-{1+1z2} ;4= {100.00+7.30} ;5=# active    , pending   , closed    ; +0.`
- `bench/holdout-x40/prices.csv` (`76 -> 66`, `−10`, `systasis:alg-table`):
  `Φ G1/30, 0=SKU-{1+1%7z3};1=2026-09-{1+1%28z2};2={12.50+0.05};3={10+3};4=USD.`
- `bench/holdout-tbl/markdown-table.md` (`131 -> 122`, `−9`, `systasis:alg-table`):
  `Φ G2/10| 0,6=;2= {40.0+-2.5} s ;3= {30+-2}.0 s ;4= {22.0+-1.5} s ;5= **{-12.5+-1.7}%** .`
- `bench/holdout-work/unified-diff.patch` (`384 -> 378`, `−6`, `systasis:diff-hunk`):
  `Φ D p h->git hdr(100644); H.`
- `bench/holdout-work/email-thread.txt` (`477 -> 475`, `−2`, `systasis:quote-run`):
  `Φ Q>: Qn="> "*n.`

## Empirical negative space (tested & rejected in X212 experiments)

- `du-real` `fc` prefix-coding (`257 -> 282` before clause) and `apt-real` delimited
  `/now`/arch stripping (`804 -> 808`) or line-start `=ver` ditto (`804 -> 840`):
  disrupt `CHIRON`'s `\n`/glyph BPE merges across rows.
- `node-help` 2-col col-30 unwrapping (`837 -> 855`): breaks `CHIRON`'s
  30-space+`\n` glyph folding.
- `findmnt` option prefix/ditto (`342 -> 375`), `dpkg-l` package `fc` (`594 -> 598`),
  `ps-real` tabular without/with ditto (`375 > 372`), `ls-real` 2-block tabular
  (`463 > 405`), `vmstat` tabular (`157 > 135`), `df-real` tabular (`130 > 114`).
- `ps-aux-real` line-11 bash subcommand macro (`964 > 938`, header macro cost
  exceeded `CHIRON`'s own `§` savings) and low-profile `p1` (`943 > 938` without
  row recovery).
- Extended `sibyl` `wordGrid`/`capGrid` sweep (`611..953` >= X211) and greedy
  rule-drop / single-swap on existing X211 `§` wires (`0` delta on 19/20 wires,
  `−1` on `ps-aux-real`).
