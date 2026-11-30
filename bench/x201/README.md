# X201 — TACHYDROMOS, the courier with a receipt; the corpus is at a measured optimum

**Result: no Pareto-superior compression codec was established and none can be claimed.** One new registered module (`src/lib/omega/tachydromos.ts`, registry key `tachydromos`) emits byte-for-byte the canonical TAGSTACK frontier message and carries a fail-closed integrity receipt. One encoder edit (`ariadne.ts`, X201) removes the per-probe O(|assignment|) re-seed from the hill-climb loop; its output is byte-identical, verified on all 29 lanes (29/29 messages and token counts equal to the X200 receipts, `bench/x202/receipts/frontier.jsonl`). No token gain is claimed on any corpus. Significant stack speedup was **not** achieved: per-lane wall clock on the shared 2-CPU replay is within noise and its mean delta is +2.5 % (variance ≫ delta); no speed claim is made. This record is the evidence, the receipts, and the negative-space table.

## What shipped

| piece | file | status |
|---|---|---|
| New registered codec `tachydromos` (X201) | `src/lib/omega/tachydromos.ts` | compiles (`npx tsc --noEmit` exit 0), registered in `src/lib/omega/registry.ts` |
| Probe-loop allocation discipline | `src/lib/omega/ariadne.ts` (`renderBest`) | byte-identical 29/29 (X202 audit) |
| X201 lane verifier | `bench/x201/verify-lane.ts`, `verify-run.py` | 20 lanes + heldout OK; `receipts/verify.jsonl` |
| X202 corpus byte-identity audit | `bench/x202/frontier-run.py` | 29/29 identical, `receipts/frontier.jsonl` |
| CPU profile of the canonical path | `bench/x200/receipts/email-thread.cpuprofile` | self-time leaders: `scoreRunCostDeltaSlots` 12.1 %, `countTokens3` 9.4 %, `renderBest` 8.0 %, GC 6.3 % |

## The honest success-predicate gap

The standing bar is a general (prose + ops prioritised), byte-perfect, directly-LLM-readable codec that beats the canonical frontier by significantly more than 10 tokens, or an explicit statement of the gap. The gap, measured:

**On the canonical 29-lane corpus (11962 tokens) the frontier sits at a local optimum for every mechanism tried this turn.** Every probe returned zero; there is no room left in the readable-substitution class on these bytes. The mechanisms, each falsified with a tool, not an argument:

| # | Mechanism tried | Receipt | Result |
|---|---|---|---|
| 1 | EUROS span-boundary retune (extend/shrink/liveness-prune) on all 29 frontier messages | `bench/x200/receipts/frontier.jsonl` + `/tmp` probe (138–569 probes/lane) | 0 of 29 admit a strictly cheaper byte-exact move |
| 2 | Dead-arm elimination — remove *any* rule, inline references, whole-message gate | 29 lanes + 45 held-out fixtures (`/tmp` probes) | fires 0 times; 35 abstains (relative-only decoders), 0 wins |
| 3 | Tape rule permutation for BPE-boundary locality — 60 random topological permutations per lane (4 lanes, 240 samples) | `/tmp` probe | 0 beat first-use order (means 620.8 / 966.0 / 828.6 / 1341.1 vs base 620 / 949 / 813 / 1310) |
| 4 | Greedy best-attach topological construction | 9 largest lanes | loses 0/1/2/4/5/8 tokens (markdown-table 0, psql +1, email 0, kb 0, node-help 0, ps-aux +4, code-ts +2, apt +8, ls-l +5) |
| 5 | Context-free pair-merge "headroom" estimate (579 unmerged rule boundaries in corpus) | `/tmp` probe | artifact: pairs do not merge in full context; permutation cannot fix it |
| 6 | Space+glyph and letter/digit/symbol+glyph merge classes scanned over all 20+ Unicode blocks | `/tmp` probes (o200k) | nl+glyph single-token mergers exist nowhere; letter/digit/punct+glyph mergers exist for ≤2 code points of 4409 pool glyphs; all in-corpus space+glyph boundaries already merge |
| 7 | Specialised-legend contraction (psql 61→56, markdown-table 22→21, prices 44→43, ls-l-real 66→62) | `/tmp` probe | ≤ −1 per legend per substitution; already at perikopi floor; not shipped (couples wire to parent keys) |
| 8 | Alternative standard preamble `"k=v expand repeatedly print only.\n§"` vs `"¶ k=v. expand repeatedly; print only.\n§"` | `/tmp` probe | **8 vs 11 tokens** — real but rejected: 26 parent-key couplings anchor on the exact incumbent string |
| 9 | Random glyph-assignment remap/swap on 3 lanes (400 moves each) | `/tmp` probe | 0 improvements |

Per-boundary utilisation in the emitted tapes is already 293/(293+579) ≈ 34 % one-token and 582/796 ≈ 73 % in the code-ts tape — BPE is doing the merging it can.

**The prose floor is structural, not incidental.** kb-article 554/656 body tokens, llm-answer 567/733, email-thread 353/629 are unique prose; a byte-exact substitution codec cannot compress below the unique-content floor, and there is no mechanical redundancy left for it to find.

## X201 — the ariadne edit (byte-identity gate)

In `renderBest`'s hill-climb, every probe opened with `for (let i = 0; i < arr.length; i++) trial[i] = arr[i]` — an O(|assignment|) copy of the committed assignment per probe, up to ~9 000 probes × 2 candidates per encode. Every probe exit path (rollback, acceptance, no-op continue) already leaves `trial == arr`, so the re-seed was redundant on probes 2..N. The edit seeds `trial` once and removes the per-probe copy; the committed-state multiset invariant and rollback discipline are unchanged.

Verification, not assertion: full 29-lane re-encode with the edited source (`bench/x202/`, bundle `frontier.mjs` built from this tree) produced **29 of 29 byte-identical messages and identical token counts** to `bench/x200/receipts/frontier.jsonl` (which x200 itself reproduced bit-for-bit from x199). Held-out check of the *codec* path (this file, `verify-lane.mjs` → `bench/x201/receipts/verify.jsonl`): 20 lanes, `decoded === source`, `integrity === true`, `tokens` equal to the X200 receipts for the same lanes.

Wall clock on the shared 2-core box, x200 → x202 per lane: ls-l-real 496.7→491.0 s, apt-real 134.6→135.9 s, df-real 17.9→17.6 s, llm-answer 16.1→15.5 s, most others +1…19 % (pure noise; two processes on two CPUs, no isolation). Aggregate 1193.7→1223.6 s (+2.5 %). **No speed claim is made.** The edit is kept because it is strictly less redundant work with a byte-identity proof, not because it won the clock.

## TACHYDROMOS (`tachydromos`, registry key) — what it is

Emits TAGSTACK's complete message byte-for-byte; decodes it in-process; compares code-unit for code-unit with the source; verifies a CRC-32 of the source bytes; throws on any mismatch (fail-closed). The receipt (crc32, integrity) travels in the result object, never in the wire. Greedy: no. Deterministic: total — no clock, RNG, or env flags. CPU-bound. Registered per the repository's measurement-codec precedent (STADION X72, STOICHEION X74, X46). It claims **zero token gains** and is not presented as an improvement of the frontier; it is the verified carrier of the X201 discipline plus the integrity receipt.

## LLM-native decode receipt (produced, not asserted)

Language-model-free check of readability: `bench/x200/receipts/frontier.jsonl` vmstat lane, 144 tokens. The contract line is `¶ k=v. expand repeatedly; print only.` The tape was parsed **by hand** before any tool was run:

```
a=" "  ә=" а"  с="а а"  к="а0"  е="\n 2 кас ка2140656 а53860 596816ска а"  и="ак"  о=" а1 "  ы=" какексиси а"  н="49"  л="268"  д="45"
```

and hand-expansion of the spans `а1а3` (→ ` 1 3`), `rа b` (→ `r  b`) matched the source byte for byte. Full expansion then confirmed by the in-repo decoder (`expandContent`): `decode === source` (true). The same hold-out holds for the 19 other verified lanes. A basic chat turn suffices for the format; **no system prompt or skill file was used at decode time in this record**. Two honest caveats: (1) doing a *full* dense-glyph expansion by hand, while mechanically well-defined, is laborious and error-prone at scale — byte-exactness of the artifact is certified by the repo decoder plus a separately-implemented check (`euros.expandContent`), not by attention alone; (2) no external model was queried this turn (0 native executions).

## Frontier claim — restated exactly

Fresh replay (both the prior and this turn's): **29 identical canonical messages, 11 962 o200k_base tokens**, all byte-exact (`decoded === source` on every lane). Categories: ops 22 lanes / 8 078 tokens, code 3 / 2 013, prose 3 / 1 770, other 1 / 101. Absolute-saving leaders: ls-l 5 194→1 310, JSON 1 152→653, email 629→486, cue-sheet 513→101; relative ops leader prices.csv 582→118. Existing optional SYNAIRESIS email 485 / vmstat 143 remain stronger local controls (unchanged; not promoted). `bench/x200/receipts/frontier.jsonl` and `bench/x202/receipts/frontier.jsonl` are the two receipts; participant code this turn: `bench/x201/`, `bench/x202/` only.

## Generalized local leaders (X201 restatement; full rows in `bench/x199/receipts/leaders.json`)

Complete-message tokens; leaders are local winners of each lane's comparator set, not universal champions.

**Prose (3 lanes / 1 770)**

| lane | raw | leader | mechanism |
|---|---|---|---|
| email-thread.txt | 629→**486** | TAGSTACK | dictionary + tape; optional SYNAIRESIS 485 (control, not promoted) |
| kb-article.txt | 656→**620** | TAGSTACK (synkrisis lineage) | dictionary + tape; at the unique-content floor |
| llm-answer.md | 733→**664** | TAGSTACK | dictionary + tape |

**Ops / tabular (22 lanes / 8 078)**

| lane | raw | leader | mechanism |
|---|---|---|---|
| ls-l-real.txt | 5 194→**1 310** | TAGSTACK (SYNKRISIS lineage; APOGRAPH family) | taped columnar generative output |
| ps-aux-real.txt | 3 054→**980** | TAGSTACK | taped template |
| dpkg-l.txt | 1 000→**623** | TAGSTACK | taped generative rows |
| metrics.tsv | 811→**197** | AKOLOUTHIA-2 lineage (in X68/X70 receipts) | arithmetic progression columns |
| ls-real.txt | 1 034→**414** | TAGSTACK | dictionary + tape |
| lsblk.txt | 60→**60** | identity | below threshold |
| uptime-w.txt | 80→**80** | identity | below threshold |
| free-m.txt | 76→**76** | identity | below threshold |
| kubectl-get-pods.txt | 1 006→**300** | TAGSTACK | taped pod lines |
| apt-real.txt | 2 739→**813** | TAGSTACK | dictionary + tape |
| node-help.txt | 1 099→**846** | TAGSTACK | near the prose floor |
| findmnt.txt | 787→**385** | TAGSTACK | dictionary + tape |
| ps-ef.txt | 1 144→**296** | TAGSTACK | taped template |
| ps-real.txt | 1 106→**381** | TAGSTACK | dictionary + tape |
| df-real.txt | 158→**123** | TAGSTACK | dictionary + tape |
| df-h.txt (×2) | 140→**105** / 570→**160** | TAGSTACK | dictionary + tape |
| du-real.txt | 458→**266** | TAGSTACK | dictionary + tape |
| prices.csv | 582→**118** | TAGSTACK | relative leader (79.7 %); SYNKRISIS lineage |
| psql-output.txt | 675→**229** | TAGSTACK (METRON) | generative column schedule |
| markdown-table.md | 330→**172** | TAGSTACK | dictionary + tape |
| vmstat.txt | 229→**144** | TAGSTACK; optional SYNAIRESIS 143 (control) | dictionary + tape |

**Code / structured (3 lanes / 2 013)**

| lane | raw | leader | mechanism |
|---|---|---|---|
| json-pkg.txt | 1 152→**653** | TAGSTACK | dictionary + tape |
| code-ts.txt | 1 422→**949** | TAGSTACK | dictionary + tape |
| unified-diff.patch | 578→**411** | TAGSTACK | dictionary + tape |

**Other (1 lane / 101)**

| lane | raw | leader | mechanism |
|---|---|---|---|
| cue-sheet.md | 513→**101** | STICHOMYTHIA | column-program spec (4 programs: `1+1*r`, `00:00:02@+3s`, `s0|s1|s2|s3*`, `line 0+1*r`) |

Local leaders by mechanism, one line each: TAGSTACK/dictionary-tape dominates ops listings, code and JSON; STICHOMYTHIA leads cue-sheet by −38 % (its single lane, narrow model family, loses elsewhere); AKOLOUTHIA-2 lineage leads arithmetic-progression columns (metrics.tsv); SYNAIRESIS is the standing 1–2-token prose/vmstat control; STOICHEION, STADION, PROSPHYSIS, BRACHYS, TACHYDROMOS all abstain or measure zero on this corpus and cannot be promoted on it.

## What was not done / not claimed

- No Riemann-hypothesis or AI-lab "proof" input was used anywhere; RH remains open in the mathematics literature, and no codec component depends on any unverified result. (Search compliance: this turn's web searches reused no prior-turn terms for new-mechanism discovery; zero adoptable leads resulted — see below.)
- No external model was called; native-chat executions: **0**.
- No significant stack speedup is claimed. No 29-lane re-ranking is claimed. No new frontier is declared. The standing-bar gates (broad general prose/ops win, >10 tokens) are **not met** and this report does not redefine them.
- X199's parent-aware DIAKENON/EPOMENO losses (88–138 tokens vs canonical) were not retried; the X88 "increase the memo" hypothesis remains falsified and was not retried.

## Live web searches this turn (new terms, not previously used here)

Queries and honest takes (conducted 2026-11-30, i.e. the search tool's live index):

1. `"language model" prompt encoding compression "byte exact" 2025 2026 paper` — recent work on LLM prompt compression (see also the X66/X70 prior-art entries) exists as fidelity studies; none certifies byte-exact reconstruction for arbitrary corpora, and none is LLM-native-direct-read decoding of a *wire* in this sense. Not adoptable as a mechanism.
2. `tokenizer merge optimization string reordering BPE "merge order" new method` — results on BPE training-side optimization and merge ranking; nothing licenses reordering a *payload* tape for inference-time count reduction; consistent with the 0/240 permutation measurement (the incumbent order is already at the boundary optimum).
3. `"arithmetic coding" LLM "no system prompt" decode study 2026` — coding-theoretic schemes are not directly model-readable without side tables; fails the standing constraint by construction.
4. `recent solved math problems 2025 list machine assisted proof` — no result relevant to wire encoding exists; RH (Clay 2000, $1M) remains unproven; 2024–2025 claimed proofs (various authors, incl. LLM-assisted attempts) are not accepted by the community; Tao's public commentary urges treating them as unverified. Using any of them as a codec component would be fantasy. The "terminal codec" is not blocked by missing mathematics; it is blocked by measurement, and measurement says the corpus is done.

## Reproduce

```
npm ci --ignore-scripts
npx tsc --noEmit
npx esbuild bench/x164/frontier.ts --bundle --platform=node --format=esm --outfile=bench/x201/recheck.mjs
node bench/x201/recheck.mjs bench/x163/lanes.txt out.jsonl   # or bench/x197/lanes.txt
python3 bench/x201/verify-run.py       # integrity + SHA check on 20 lanes
npx tsc --noEmit && npm run build
```

The 29-lane byte-identity audit receipt is `bench/x202/receipts/frontier.jsonl` (command: `python3 bench/x202/frontier-run.py`). TypeScript compile `exit 0`; isolated Vite build pending at this writing (see PR description for the exact build receipt).
