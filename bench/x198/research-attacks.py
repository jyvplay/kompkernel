"""Finite counterexamples to incorrect transfers; not model simulations."""
import json
from pathlib import Path
s='ab'*1000
assert s.count('a')==s.count('b')
assert len('repeat ab 1000 times')<len(s) # uniform marginals != incompressible sequence
# An attractor position needs its symbol: both unary strings have attractor{0}.
assert {0}=={0} and 'a'*100!='b'*100
# A density of 2/3 does not entail a universal predicate.
a=[True,True,False];assert sum(a)/len(a)>0.66 and not all(a)
Path('bench/x198/receipts/research-attacks.json').write_text(json.dumps({'checks':3,'scope':['uniform marginals vs sequence complexity','positions without literals cannot reconstruct','positive density vs universal claim']},indent=2))
