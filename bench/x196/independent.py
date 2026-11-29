"""Independent Python implementation, not an independent person/native model."""
import heapq,json
from pathlib import Path
R=Path('bench/x196/receipts')
def units(s):return len(s.encode('utf-16-le'))//2
def decode(body,mode):
 assert mode in ('space','LF','lex') and units(body)<=200000;body.encode('utf8')
 first,stream=body.split('\n',1);groups=json.loads(first);assert isinstance(groups,list) and 1<=len(groups)<=12 and groups[-1]
 entries={};words=set();counter=0;size=0
 for depth,group in enumerate(groups,1):
  assert isinstance(group,list) and counter+len(group)<=10**depth
  for word in group:
   assert isinstance(word,str) and word not in words;word.encode('utf8');words.add(word);size+=units(word);assert len(words)<=1024 and size<=200000
   entries[str(counter).zfill(depth)]=word;counter+=1
  counter*=10
 assert entries and all('0'<=c<='9' for c in stream)
 output=[];code=''
 for c in stream:
  code+=c
  if code in entries:output.append(entries[code]);code='';assert len(output)<=12000
  else:assert len(code)<12
 assert not code and output
 result={'space':' ','LF':'\n','lex':''}[mode].join(output);assert units(result)<=50000;return result
pairs=json.loads((R/'unit-pairs.json').read_text())
for p in pairs:assert decode(p['folded'],p['mode']).encode()==p['source'].encode()
attacks=json.loads((R/'attacks.json').read_text())
for body in attacks:
 try:decode(body,'space')
 except (AssertionError,ValueError,UnicodeError,TypeError):pass
 else:raise AssertionError('malformed accepted')
weights=json.loads((R/'weights.json').read_text())
for row in weights:
 w=row['weights'];q=w+([0]*((9-(len(w)-1)%9)%9) if len(w)>1 else []);heapq.heapify(q);cost=0
 if len(w)==1:cost=w[0]
 else:
  while len(q)>1:
   x=sum(heapq.heappop(q) for _ in range(10));cost+=x;heapq.heappush(q,x)
 assert cost==sum(a*b for a,b in zip(w,row['lengths']))
# Semantic equality is not a uniquely decodable byte channel.
forms=[b'a b\n',b'a  b\n',b'a b\r\n'];assert len(set(forms))==3 and len({b' '.join(s.split()) for s in forms})==1
# A truncated prefix is not a complete code, and leading zero codes are strings.
assert decode('[[],["a","b"]]\n000100','space')=='a b a'
try:decode('[[],["a","b"]]\n0','space')
except AssertionError:pass
else:raise AssertionError('truncation')
heldout=0
for f in R.glob('heldout-[0-9][0-9].json'):
 row=json.loads(f.read_text())
 for p in row['plans']:
  assert decode(p['folded'],p['mode']).encode()==Path(row['path']).read_bytes();heldout+=1
summary=dict(roundtrips=len(pairs),heldoutPlans=heldout,malformed=len(attacks),huffmanCostChecks=len(weights),modalAndBoundaryChecks=3,native='NOT_RUN');(R/'independent.json').write_text(json.dumps(summary,indent=2));print(summary)
