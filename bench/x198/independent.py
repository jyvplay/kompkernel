"""Separate decoder: reconstruct contexts from a rolling tuple, no TS imports."""
import json
from pathlib import Path
checks=0
for p in json.loads(Path('bench/x198/receipts/pairs.json').read_text()):
    out=[];history=();table={};k=p['k']
    for row in json.loads(p['folded']):
        values=row.split(' ') if isinstance(row,str) else range(row)
        for item in values:
            word=item if isinstance(row,str) else table[history]
            if len(history)==k:table[history]=word
            out.append(word);history=(*history,word)[-k:]
    assert ' '.join(out).encode()==p['source'].encode()
    checks+=1
# Modal counterexample: executable success does not constrain a receiver that
# outputs nothing. This is a logical countermodel, not a simulated model trial.
p=next(p for p in json.loads(Path('bench/x198/receipts/pairs.json').read_text()) if p['source'])
assert ''.encode()!=p['source'].encode()
Path('bench/x198/receipts/independent.json').write_text(json.dumps({'pairs':checks,'modalCounterexample':True,'nativeRuns':0,'scope':'same author, separate implementation; not independent personnel'},indent=2))
print(checks)
