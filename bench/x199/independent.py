import json
from pathlib import Path

def decode(wire,k):
 rows=json.loads(wire);out=''
 for i,row in enumerate(rows):
  if isinstance(row,str):out+=row;continue
  assert row is None and isinstance(rows[i+1],str)
  left=out[-k:];right=rows[i+1][:k];assert len(left)==len(right)==k
  gaps=set()
  # Independent substring search instead of the TS character-slice loops.
  start=out.find(left)
  while start!=-1:
   a=start+k;end=out.find(right,a+1)
   while end!=-1 and end-a<=256:
    gaps.add(out[a:end]);end=out.find(right,end+1)
   start=out.find(left,start+1)
  assert len(gaps)==1
  out+=next(iter(gaps))
  assert len(out)<=6000
 return out
pairs=json.loads(Path('bench/x199/receipts/pairs.json').read_text())
for p in pairs:assert decode(p['folded'],p['k']).encode()==p['source'].encode()
# All matches must agree, not merely nearest or first occurrence.
try:decode(json.dumps(['abcdefghFIRSTijklmnop abcdefghSECONDijklmnop abcdefgh',None,'ijklmnop']),8)
except AssertionError:pass
else:raise AssertionError('ambiguous gap accepted')
# An executable inverse supplies no behavior guarantee for a receiver that returns empty.
assert any(p['source']!='' for p in pairs)
Path('bench/x199/receipts/independent.json').write_text(json.dumps(dict(pairs=len(pairs),ambiguousRefused=True,modalCountermodel=True,nativeRuns=0,independentPersonnel=False),indent=2))
print(len(pairs))
