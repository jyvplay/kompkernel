"""Separate Python state-machine inverse; not independent personnel."""
import json,re
from pathlib import Path
R=Path('bench/x193/receipts')
def units(s):return len(s.encode('utf-16-le'))//2
def undo(body,width):
 if width not in [2,4,8,16] or units(body)>50000:raise ValueError('domain')
 parts=body.split(' ')
 if len(parts)>10000:raise ValueError('events')
 dictionary=[];previous=None;out=[];length=0
 for raw in parts:
  if '^' in raw:
   if not re.fullmatch(r'\^[1-9][0-9]{0,3}',raw) or int(raw[1:])>len(dictionary):raise ValueError('reference')
   phrase=dictionary[int(raw[1:])-1]
  else:phrase=[raw]
  for field in phrase:
   length+=units(field)+(1 if out else 0)
   if length>50000 or len(out)>=10000:raise ValueError('expansion')
   out.append(field)
  if previous is not None and len(dictionary)<1024:
   joined=previous+phrase
   if len(joined)<=width and units(' '.join(joined))<=2048:dictionary.append(joined)
  previous=phrase
 return ' '.join(out)
checks=0
for x in json.loads((R/'unit-pairs.json').read_text()):assert undo(x['folded'],x['width']).encode()==x['source'].encode();checks+=1
attacks=json.loads((R/'attacks.json').read_text())
for body in attacks:
 try:undo(body,4)
 except (ValueError,UnicodeError):checks+=1
 else:raise AssertionError('malformed accepted')
freshChecks=0
if (R/'heldout.json').exists():
 for row in json.loads((R/'heldout.json').read_text())['rows']:
  expected=Path(row['path']).read_bytes()
  for p in row['plans']:assert undo(p['folded'],p['width']).encode()==expected;freshChecks+=1
(R/'independent.json').write_text(json.dumps(dict(checks=checks+freshChecks,coreChecks=checks,freshChecks=freshChecks,malformedRejected=len(attacks),native='NOT_RUN',independentPersonnel=False),indent=2));print(checks+freshChecks)
