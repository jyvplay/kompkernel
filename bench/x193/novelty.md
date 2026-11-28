# AUXESIS — novelty scope, not a renamed claim of invention

The new executable operation is implicit adjacent-phrase learning: the decoder itself appends `previous emitted phrase + current emitted phrase`, including duplicates, and later numerical references address those learned entries. No explicit phrase dictionary is serialized. Literal fields seed the process; reference resolution precedes learning. Phrase boundaries and cap decisions affect all future dictionary entries, making encoder choices stateful.

This is **classical LZMW ancestry**, not a novel information-theoretic primitive. AUXESIS adapts it to space-preserving literal text, bounded phrase/dictionary storage, explicit refusal and a BPE-local-gain parser rather than standard greedy longest-prefix parsing. A new repository implementation is not synonymous with an unprecedented compression mechanism.

Closest inspected contrasts:
- CHIRON/VERITAS family: explicit phrase rules in the message. Comments mentioning LZ78 do not implement this particular adaptive update, but are relevant dictionary-compression ancestry.
- MNEMA: latest completed word matching a prefix, not learned multi-field concatenations.
- MARTYS: whole-payload distinct literal witness lookup; noncausal and no learned phrase state.
- DIADOCHI: predecessor-selected FIFO queues are explicitly transmitted; not an implicitly grown dictionary.
- MONODROMOS: edge multiplicities + unique Euler reconstruction; no temporal phrase indices.
- DIEXODOS: graph bridge uniqueness with a paid graph; not concatenation learning.
- DESMI: explicitly transmitted superstring reservoir and substring ranges.
- THESI: explicit occurrence positions. SYMFRAZ: frozen-context sort/scatter. KYKLOS: cyclic word schedules. METRIDA: sum-constrained alternatives.
- SYNARMOGE/ANAPLASIS/VELTISTOS: search over explicit grammar representations, not this decoder state transition.

`receipts/inventory.json` pins 439 module headers/hashes. Searches for LZMW, Miller–Wegman and previous/current phrase concatenation found no matching operation in existing source; generic Welch references in ORACLE are not an implementation. This is not an exhaustive semantic equivalence proof over all codecs, especially large historical modules. Accordingly all-stack novelty remains **NOT_ESTABLISHED**. No assertion that human researchers were blind to adaptive dictionaries, or that a classical algorithm is an AI-only discovery.

The new-source screen includes operational Git maintenance and Rust borrowing prose, not only constructed repeated strings. Large raw gains do not become paid frontier gains by relabelling the baseline. The current parent keeps its own exact grammar/structural advantages.
