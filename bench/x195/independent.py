"""Separate Python exhaustive energy checker and existing bounded parent reader.
Not independent personnel, theorem proving, or native model evaluation.
"""
import json,importlib.util,itertools
from pathlib import Path
R=Path('bench/x195/receipts')
spec=importlib.util.spec_from_file_location('parent','bench/x182/cue-reader.py');parent=importlib.util.module_from_spec(spec);spec.loader.exec_module(parent)
cut=json.loads((R/'cut-cases.json').read_text())
for c in cut:
 def energy(bits):return sum(a*b for a,b in zip(c['a'],bits))+sum(w*bits[i]*bits[j] for i,j,w in c['pairs'])
 bits=[int(i in c['ids']) for i in range(len(c['a']))]
 assert energy(bits)==c['value']==min(map(energy,itertools.product([0,1],repeat=len(bits))))
rows=[]
pairs=json.loads((R/'grammar-pairs.json').read_text())
for p in pairs:assert parent.parent_read(p['message']).encode()==p['source'].encode()
for r in json.loads((R/'screen.json').read_text()):
 if r['result'] is None:continue
 actual=parent.parent_read(r['result']['message']);assert actual.encode()==Path(r['path']).read_bytes();rows.append(dict(path=r['path'],status='exact'))
heldout=[]
for f in sorted(R.glob('heldout-[0-9][0-9].json')):
 r=json.loads(f.read_text());p=r['candidate']
 if p is None:heldout.append(dict(path=r['path'],status='candidate unsupported'));continue
 assert parent.parent_read(p['message']).encode()==Path(r['path']).read_bytes();heldout.append(dict(path=r['path'],status='exact'))
# Actual cost may have unobserved cubic terms; singleton/pair agreement is insufficient.
f=lambda x:sum(x)-5*x[0]*x[1]*x[2]
assert min((f(x),x) for x in itertools.product([0,1],repeat=3))[0]==-2
assert all(f(x)==sum(x) for x in itertools.product([0,1],repeat=3) if sum(x)<=2)
# Dropping repulsion can reverse the winner.
assert -1-1+5>min(0,-1,-1)
# Semantic/modal collapse fails exact byte identity.
texts=[b'a b\n',b'a  b\n',b'a b\r\n'];assert len(set(texts))==3 and len({b' '.join(x.split()) for x in texts})==1
# Girth infinity does not imply unique unrestricted return walk.
a=('center','left','center');b=('center','right','center');assert a!=b and a[0]==b[0] and a[-1]==b[-1]
# Dropping the layer-validity premises from normalDelta_spec is invalid.
q,a,b,a0,b0=2,0,100,0,1;d=a0+(a-a0)%q-a;d=d if b0<=b+d else d+q;assert not b+d<=b0+q
out=dict(cutOptima=len(cut),grammarRoundtrips=len(pairs),canonical=rows,heldout=heldout,structuralCounterexamples=5,native='NOT_RUN',independentPersonnel=False)
(R/'independent.json').write_text(json.dumps(out,indent=2));print(json.dumps({k:v for k,v in out.items() if k not in ['canonical','heldout']},indent=2))
