"""Independent Python implementation; not an independent person/model."""
import json,re
from pathlib import Path
R=Path('bench/x194/receipts'); alphabet='αβγδεζηθικλμνξοπρστυφχψω'
def decode(body,minimum):
 assert minimum in (4,8,12)
 body.encode('utf8',errors='strict')
 assert len(body.encode('utf-16-le'))//2<=50000
 history=[];out=[];last=0;events=list(re.finditer('[A-Za-z]+|['+alphabet+']',body))
 assert len(events)<=10000
 for event in events:
  word=event[0];assert len(word)<=128
  if word in alphabet:word=history[alphabet.index(word)]
  out.extend([body[last:event.start()],word]);last=event.end()
  if len(word)>=minimum:
   history=[word]+[w for w in history if w!=word];history=history[:24]
 out.append(body[last:]);result=''.join(out)
 assert len(result.encode('utf-16-le'))//2<=50000
 return result
pairs=json.loads((R/'unit-pairs.json').read_text());attacks=json.loads((R/'attacks.json').read_text())
for p in pairs:assert decode(p['folded'],p['min']).encode()==p['source'].encode()
for p in attacks:
 try:decode(p['folded'],p['min'])
 except (AssertionError,IndexError,UnicodeError):pass
 else:raise AssertionError('accepted malformed input')
result=dict(roundtrips=len(pairs),malformed=len(attacks),native='NOT_RUN');(R/'independent.json').write_text(json.dumps(result,indent=2));print(result)
