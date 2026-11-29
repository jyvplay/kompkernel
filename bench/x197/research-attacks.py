"""Concrete transfer-interface counterexamples; not a Lean kernel check."""
import json,math
from pathlib import Path
# Key-sort correctness need not mean polynomial complexity in binary key size.
xs=[(2,'b'),(0,'a'),(2,'c')]
def key_sort(xs):return [v for k in range(max([x[0] for x in xs]+[0])+1) for v in xs if v[0]==k]
assert key_sort(xs)==[(0,'a'),(2,'b'),(2,'c')]
bits=40;passes=(1<<bits)+1;assert passes>10**12 # no trillion-step loop executed
# Spacing hypothesis is not optional. Repeated frequencies make the denominator zero.
f=[0.,1.];delta=[1.,1.];assert all(delta[i]>0 and delta[i]<=abs(f[i]-f[j]) for i in range(2) for j in range(2) if i!=j)
assert sum(delta[j]/(f[0]-f[j])**2 for j in [1])<=9/delta[0]
assert not (1<=abs(0-0))
# Six-cycle: distinct nonbacktracking paths meet at radius3, not radius2.
left=[0,1,2,3];right=[0,5,4,3];assert left[-1]==right[-1] and left!=right
assert left[:3][-1]!=right[:3][-1]
# A tree has infinite girth but unrestricted walks are not unique.
assert [0,1,0]!=[0,2,0]
# A perfect executable inverse coexists with an always-empty model response.
source=b'exact bytes\r\n';program=lambda b:b;model=lambda b:b''
assert program(source)==source and model(source)!=source
out=dict(checks=8,keySortBinary40BitKeyPasses=passes,scope='small explicit counterexamples; no large search/proof/model execution',native='NOT_RUN')
Path('bench/x197/receipts/research-attacks.json').write_text(json.dumps(out,indent=2));print(out)
