# X193 acceptance model (A–J)

## A. Formal objects
A source is a UTF-8-transport-stable string, at most 50,000 UTF-16 code units and 10,000 fields when split on ASCII space retaining empties. Encoder declines sources containing `^` or `<|`. Arbitrary bytes, malformed UTF-8, semantic paraphrases and Unicode normalization are outside the admitted domain. The emitted one-chat message includes its full instructions and any parent message.

## B. Access
Encoder sees the source and fixed tokenizer; executable decoder sees only message, not source or an external dictionary. A native participant must receive only public prompt bytes in a basic chat, with no tools, repository, skills.md, custom system prompt or expected output. This agent has seen sources; its self-review is not source-blind evidence. Shell, Git/GitHub, web retrieval and local Node/Python actually ran. No independent agent, external model endpoint, simulator, external expert or theorem kernel ran. `lean`, `lake` and `rustc` were not found on PATH. Concurrent processes are benchmarks, not independent researchers.

## C. Resource
Compression cost is exact o200k_base tokens of the entire message. Key/dictionary/parent and delimiters are paid, not body-only. CPU and wall time, output equality, memory bounds and native behavior are separate axes. Parallel discovery timing is not speed evidence. Speed gate uses whole-stack paired ABBA, identical message hashes and CPU/wall ratios, not a tokenizer microbenchmark alone.

## D. Quantifier order and success
Fix corpus, baseline, tokenizer, source admission and configuration family before comparison. For every emitted plan of this implementation, its deterministic inverse must reproduce source bytes. On the fixed evaluation set, require >10-token paid improvement spanning prose and ops rather than a single special document; no admitted output mismatch. Require significant whole-stack speed improvement without altered search/fidelity (declared test gate: aggregate CPU and wall B/A ≤0.9, no lane regression). Require separately sourced native-chat responses byte-equal to source on every frozen case. Finite native success would not prove `for every model, for every future input`. All-stack novelty needs more than name/keyword differences. No scientific acceptance claim until every mandatory gate passes.

## E. AUXESIS inverse and bounded proof argument
Split wire on ASCII spaces retaining empty fields. A literal emits one field; `^N` emits the prior dictionary phrase N. After each emission except the first, concatenate previous and current emitted phrases; append it (duplicates count) if field count ≤w, joined UTF-16 length ≤2048, dictionary length <1024. Width w is paid in the key and belongs to {2,4,8,16}. References cannot see the entry currently being learned. Flatten emissions and join with ASCII spaces.

Induction on emissions: encoder and decoder start with identical empty state. Encoder chooses either the next literal field or a dictionary phrase equal to the next source slice. Decoder resolves the same phrase from identical prior state. Both append the same concatenation under identical bounds, then move to identical previous-phrase state. Thus concatenated emissions equal the source field sequence. Retaining empty fields makes join(split(source)) exact, including repeated spaces; other Unicode, tabs, CRLF and NUL stay inside literal fields. A finite executable test suite supports the implementation, not a universal theorem-kernel claim or LLM behavior claim.

## F. Regime and bounds
Eight configurations (four widths × two minimum local savings). Greedy maximum local token saving among all matching dictionary entries; ties prefer longer phrases then earliest entry. Complete-message recount selects configuration non-greedily, but no global optimum. Up to 10,000 emission steps, 1,024 entries, ≤16 fields/2,048 units per learned entry. Worst-case encoder per configuration O(E D w) field comparisons plus at most 2 E D exact-tokenizer calls on strings of ≤2050 units, plus final full-message pricing. These are conservative call/work bounds, not linear-time LZMW claims. Decoder O(E w + output units), dictionary storage O(D×2048) units. No internal CPU deadline; paid parent jobs have 180-second wall caps.

## G. Adjacent problems not substituted
Raw-byte compression, raw-token improvement, grammar symbol counts, shortest superstring length, lossy task preservation, native model plausibility, self-reported equality, separately supplied decoder programs, trained tokenizers, dictionary amortization across hidden context, changing the baseline, and microbenchmark speed are all different problems.

## H. Outcome space
H+: the joint target is achievable; remains a research hypothesis, not certified here.
H−: a particular candidate fails a specified gate. No finite negative trial proves impossibility of all future codecs. A genuine general bound: with K available token IDs there are at most (K^(m+1)−1)/(K−1) token sequences of length ≤m; a deterministic decoder cannot injectively represent a larger source set within that budget. This does not prove the finite canonical frontier optimal or this task impossible.
H∂: results change with domain, tokenizer, key, native participant, dictionary caps or budget. Timeout, unsupported parent syntax and unavailable external validation remain explicit boundaries.

## I. Repairs
The initial key said “characters” for an implemented UTF-16 cap. Corrected to “UTF-16 code units”, archived initial screen/paid receipts, stopped supplemental pre-repair jobs, rebuilt bundles and reran tests/paid trials. New targeted attacks distinguish 1023 emoji + space + `a` (2048 units, entry allowed) from 1024 emoji + space + `a` (2050 units, no entry). Dictionary saturation and width-bound missing-entry attacks were added. Pre-repair evidence is historical, not accepted final evidence. Any further change resets affected gates again.

## J. Stopping/publication
Do not infer success from passing build or merging PR. Commit/publication threshold is narrower than scientific acceptance: coherent new experimental module, passing executable/compiler gates, completed fresh canonical replay, paid/runtime receipts and explicit unresolved claims. User's final merge-regardless instruction controls publication, not the scientific verdict. The highest-information remaining test is isolated native decoding; no exposed endpoint can perform it in this session. Not having that verifier is an access limit, not a proof of native impossibility.

## Twenty deceptive result shapes and attacks
1. Body savings → price key plus parent.
2. Raw win → compare canonical winner.
3. Duplicate dictionary entries deduplicated → `a b a b ^1 ^3` tests index drift.
4. LZW rather than LZMW update → `a b ^1 ^2` distinguishes whole-current phrase from its first field.
5. Insert-before-reference → first `^1` and `a ^1` must refuse.
6. Learn despite width cap → `a b ^1 ^3` at width 4 must refuse.
7. Character/code-unit conflation → emoji boundary tests above.
8. Freeze at wrong dictionary index → 1025 literal `a` fields followed by ^1024 succeeds, ^1025 refuses.
9. Drop empty fields → `  ` and mixed repeated spaces must survive.
10. Normalize line endings → CRLF differs from LF even if rendered similarly.
11. Modal shortcut → `a b\n`, `a  b\n`, `a b\r\n` collapse under whitespace normalization; `math-sanity.py` and native scorer detect the collision.
12. Semantic equality/self-report → scorer rejects explanatory text and Markdown fences.
13. Forward/self reference “eventually resolves” → dangling indices refuse; no recursive guesses.
14. Bounded frame means bounded output → repeated ^1 expansion over 10,000 fields refuses.
15. Greedy best local token choice means globally optimal → dictionary state depends on phrase boundaries, so alternative widths/thresholds need full paid trials.
16. Known discovery sources are blinded heldout → label inherited and fresh-source discovery separately; neither is native blindness.
17. Imported linear LZMW theorem applies here → alphabet, parsing rule, duplicate semantics and bounded dictionary differ.
18. Kernel proof implies model reliability → Lean access is not basic chat access; paper agents/tool loops do not establish this gate.
19. Density bound is RH → density-one can still omit one element; finite counterexample in math-sanity.
20. High girth yields unique walks → a tree has two distinct length-two return walks; determinant certificate does not encode a text.
