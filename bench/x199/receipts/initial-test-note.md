# Observed failed assertion (summary, not raw captured stderr)
The first test invocation failed with `null !== 'FIRST'` for two repeated
`abcdefghFIRSTijklmnop` blocks followed by `abcdefgh`. The longer cross-block
gap also matches and differs from FIRST. Decoder behavior was correct.
The test expectation was corrected to null; a positive case with300 separator
characters was added so the cross-gap exceeds256. Full tests and independent
Python decoder were rerun. Later boundary tests cover1..256 supplementary-scalar
gaps,257 refusal and source cap overflow.
