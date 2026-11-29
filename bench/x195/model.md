# X195 formal model, evidence thresholds and adversaries

## A–G: objects, information, costs and success
A/B. Admissible sources are UTF-8 transport-stable strings of at most 50,000 UTF-16 units. The new encoder accepts only bounded, backward-dependent CHIRON literal-substitution grammars with 2–128 rules, one recognized alphabet, no repeat/fill/range/split operation, no tokenizer special-token introduction, and a full source-equality gate. Unsupported parents remain unchanged. This is not a codec for all arbitrary binary files.

C. The encoder sees source and parent message. The executable decoder sees only the paid message, not source or optimizer graph. A native trial must supply exactly one user message with no added system instructions, tools, training, skills, source, dictionary or previous conversation. No such endpoint is exposed; NOT_RUN is mandatory.

D. Primary cost T is exact o200k_base tokens of the ENTIRE message, including decoder key and grammar. Runtime is process CPU and wall time separately; retained cache memory is also a resource. Source-side optimization data does not travel because decoding does not use it. All winner token counts are cross-checked with the reference tokenizer.

E. Target quantifier: find one fixed codec C and declared domain D such that ∀s∈D executable decode(C(s))=s; on multiple independently held-out everyday prose and ops sources, T(C(s))≤T(P(s))−11; native success must be separately measured for specified models/conditions, not inferred from an existential executable inverse. Whole-stack speed must preserve wires and show aggregate CPU and wall ratios ≤0.90 without lane regressions. Finite-corpus results do not prove distribution-wide or universal superiority.

F. Parameters: up to 64 grammar rules in a proposal pool, two rounds, singleton and pair oracle costs, eleven cardinality biases and three treatments of repulsive interactions. Max-flow uses integer capacities, no floating tolerance. Test count/bytes tolerance zero. Parent heldout child cap 180 seconds; discovery replay has no claimed CPU bound beyond the existing pipeline. Runtime benchmark is fresh-process ABBA on six existing lanes, paused discovery workers, not concurrent wall timing.

G. Not equivalent: binary compression vs token compression; raw vs parented costs; grammar RHS symbols vs tokenizer tokens; min-cut surrogate vs actual cost; decoding program vs model behavior; exact bytes vs paraphrase; tool-assisted proof search vs basic chat; heldout vs reused fixtures; search implementation vs new coding primitive; time/space tradeoff vs Pareto improvement.

## H: outcome space
- H+: all stated gates pass with compiler/test receipts, paid broad gains, fresh holdouts, native trials and significant speed evidence. Small gains cannot be relabeled broad.
- H−: a universal impossibility claim requires a matching theorem. For a fixed finite token alphabet of size V, fewer than ∑_{i=0}^{k}V^i messages cannot injectively encode a larger source set into ≤k tokens. This cardinality obstruction rules out some universal claims, NOT improvement on this corpus or model-aware structured sources.
- H∂: exact emitted wires with incomplete behavioral verification, insufficient novelty, small/narrow gains or failed speed gate. Current work must remain here unless H+ evidence actually arrives.

## Construction and proved portion
Let F(S) be the paid token price after eliminating grammar rules S by substitution. Measure a_i=F({i})−F(∅) and c_ij=F({i,j})−F({i})−F({j})+F(∅). Propose minimizing Q(x)=∑a_i x_i+∑min(c_ij,0)x_i x_j+λ∑x_i. Other proposal modes replace positive c_ij terms by c_ij x_i or c_ij x_j. This is not a claim that F is quadratic, submodular, or bounded by Q.

For c≤0, 2c x_i x_j=c(x_i+x_j)−c|x_i−x_j|. Therefore the attractive quadratic has unary capacities plus nonnegative cut capacities. Negative unaries add a constant independent of x. Max-flow/min-cut computes a GLOBAL minimizer of this SURROGATE, with x=1 on the source side. `test.ts` checks 700 small energies against exhaustive enumeration; Python repeats this independently. No theorem prover ran.

Elimination preservation: replacing every use of one nonterminal with its RHS and removing its definition preserves expansion in an acyclic grammar. Apply later-first; bounded guards reject oversized intermediate wires. Full decoding against the original source arbitrates. Proposal rounds are monotone in REAL cost, so the overall optimizer remains heuristic/greedy across rounds despite exact min-cut subproblems. It can keep the original message and never worsens measured token cost in its admitted domain; added CPU prevents claiming unconditional Pareto dominance.

CPU bound: at most two rounds of O(r²) price calls and 33 flows each, r≤64. Generic Dinic bound O(V²E) per flow, V≤66 and E=O(r²). Each price explicitly substitutes rules under the 50k cap and tokenizes the whole resulting message; these are not constant-time oracle operations. No wall-clock stopping inside TOMOGRAFI.

## At least 15 deceptive result shapes
1. A one-token win called significant. 2. Pair-control gain attributed to graph cuts. 3. Reused heldout file called unseen. 4. Unsupported input silently counted as exact. 5. Body-only price. 6. Minimized RHS symbols called minimized BPE tokens. 7. Q optimum called F optimum. 8. Positive interactions silently discarded in a proof. 9. Missing higher-order terms treated as zero. 10. Test suite called universal proof. 11. Pure inverse called native trial. 12. Source-aware self-decoding called blinded evaluation. 13. Memoized repeated input called faster cold throughput. 14. CPU gain with memory increase called Pareto without qualification. 15. Partial replay called canonical frontier. 16. Lean source retrieval called kernel verification. 17. A proportion bound called full RH. 18. High girth called unique unrestricted walks. 19. Repaired statement inheriting old verification. 20. Publication/merge called scientific acceptance.

Modal test: construct distinct byte strings with the same whitespace-normalized content; semantic equivalence cannot select the original. Likewise an executable inverse can succeed in a world where a native model always emits an empty answer. `independent.py` executes the byte counterexample and quadratic-surrogate counterexamples. Synthetic tests are not model responses.

## Repair and stopping
Repaired code must rerun all affected unit, source, independent and cost gates, with targeted patch attacks. A failed research hypothesis is not a code repair. Stop only with an honest artifact/evidence boundary: no fabricated superior codec or proof. A fresh source-blind native trial is the highest-information behavioral test, but cannot fix poor paid compression. A genuinely new cheaper representation remains a separate unresolved research task.
