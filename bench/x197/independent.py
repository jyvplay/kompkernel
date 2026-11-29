"""Separate Python inverse and graph oracle; not independent personnel."""
import itertools,json
from pathlib import Path
R=Path('bench/x197/receipts')
def units(s):return len(s.encode('utf-16-le'))//2
def decode(body):
 assert units(body)<=150000;body.encode('utf8');rows=json.loads(body);assert isinstance(rows,list) and len(rows)<=10000
 cells=[];edges=[]
 for row in rows:
  if isinstance(row,str):row.encode('utf8');cells.extend(row);edges.extend([-1]*len(row))
  else:
   assert isinstance(row,list) and len(row)==2 and all(type(n) is int for n in row)
   p,n=row;assert 0<=p<=9007199254740991 and 1<=n<=20000;cells.extend([None]*n);edges.extend(range(p,p+n))
  assert len(cells)<=20000
 # Topological propagation from grounded literals, not TS's path-chasing DFS.
 reverse=[[] for _ in cells];queue=[i for i,c in enumerate(cells) if c is not None]
 for i,p in enumerate(edges):
  if p>=0:assert p<len(cells);reverse[p].append(i)
 for p in queue:
  for i in reverse[p]:cells[i]=cells[p];queue.append(i)
 assert len(queue)==len(cells)
 out=''.join(cells);assert units(out)<=50000;out.encode('utf8');return out
pairs=json.loads((R/'unit-pairs.json').read_text())
for p in pairs:assert decode(p['folded']).encode()==p['source'].encode()
attacks=json.loads((R/'attacks.json').read_text())
for s in attacks:
 try:decode(s)
 except (AssertionError,ValueError,UnicodeError,TypeError):pass
 else:raise AssertionError('attack accepted')
ss=json.loads((R/'suffix-cases.json').read_text())
for row in ss:
 s=row['source'];sa=sorted(range(len(s)),key=lambda i:s[i:].encode('utf-16-be'));assert sa==row['sa']
 for r in range(1,len(sa)):
  i,j=sa[r-1:r+1];n=0
  while i+n<len(s) and j+n<len(s) and s[i+n]==s[j+n]:n+=1
  assert n==row['lcp'][r]
# Exhaustive functional graphs: an edge cycle lacks grounding even when all
# intended characters happen to be the same. Never fill it by plausible guessing.
graphs=0
for n in range(1,6):
 for choices in itertools.product(range(-1,n),repeat=n):
  rows=['a' if p<0 else [p,1] for p in choices];valid=True
  for start in range(n):
   seen=set();v=start
   while v>=0 and v not in seen:seen.add(v);v=choices[v]
   if v>=0:valid=False;break
  try:out=decode(json.dumps(rows));accepted=True
  except AssertionError:accepted=False
  assert accepted==valid
  if accepted:assert out=='a'*n
  graphs+=1
heldout=0
for f in R.glob('heldout-[0-9][0-9].json'):
 row=json.loads(f.read_text())
 for p in row['plans']:assert decode(p['folded']).encode()==Path(row['path']).read_bytes();heldout+=1
forms=[b'a b\n',b'a  b\n',b'a b\r\n'];assert len(set(forms))==3 and len({b' '.join(s.split()) for s in forms})==1
summary=dict(roundtrips=len(pairs),heldoutPlans=heldout,malformed=len(attacks),suffixArrays=len(ss),functionalGraphs=graphs,modalCollision=True,native='NOT_RUN');(R/'independent.json').write_text(json.dumps(summary,indent=2));print(summary)
