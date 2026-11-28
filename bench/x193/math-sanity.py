"""Finite attacks on theorem transfers, not a Lean/kernel verification."""
import json,itertools
from fractions import Fraction as F
from pathlib import Path
checks=0
# Fixed-T moment-certificate algebra with exact square roots (integer squares).
# Hypotheses tr>=N-R1, fr<=kN+R2, B>=0 and lower>=the seam bound.
for N,tr,m,t,B,NII in itertools.product(range(1,5),range(5),range(4),range(4),range(3),range(3)):
 if m>t:continue
 R1=max(0,N-tr);k=F(t*t,N);R2=0;fr=m*m
 lower=4*tr-fr-2*N-3*NII-B*(4+2*m+B)
 conclusion=(2-k)*N-(4*R1+R2+3*NII+B*(4+2*t+B))
 assert conclusion<=lower;checks+=1
# Density-one membership is not universal membership: only element 1 missing.
for n in [2,10,100,10000]:assert F(n-1,n)<1 and 1 not in range(2,n+1);checks+=1
# Girth does not imply unique walks: two length-two returns in an acyclic tree.
walks=[('a','b','a'),('a','c','a')];assert len(set(walks))==2;checks+=1
# Modal whitespace loses distinctions even if a typical spelling is guessed.
originals=[b'a b\n',b'a  b\n',b'a b\r\n'];assert len(set(originals))==3 and len({b' '.join(x.split()) for x in originals})==1;checks+=1
# Finite channel count, K-token alphabet: sum of lengths <=m cannot represent
# more distinct objects than messages, regardless of semantic plausibility.
for K in [2,3,4]:
 for m in range(6):
  messages=[x for n in range(m+1) for x in itertools.product(range(K),repeat=n)]
  assert len(messages)==(K**(m+1)-1)//(K-1);checks+=1
Path('bench/x193/receipts/math-sanity.json').write_text(json.dumps(dict(checks=checks,kernel='NOT_RUN',scope='finite fixed-T algebra and explicit transfer counterexamples; no zeta or graph construction theorem verified'),indent=2));print(checks)
