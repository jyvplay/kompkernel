"""Summarize measured results; never fill missing lanes with old results."""
import json,hashlib
from pathlib import Path
R=Path('bench/x198/receipts')
b={x['path']:x for x in map(json.loads,Path('bench/x196/receipts/frontier.jsonl').read_text().splitlines())}
n={x['path']:x for x in map(json.loads,(R/'frontier.jsonl').read_text().splitlines())}
for p,r in n.items():assert r['decoded'].encode()==Path(p).read_bytes()
paid=[]
for f in sorted(R.glob('paid-??.json')):
 r=json.loads(f.read_text());paid.append(dict(path=r['path'],baseline=b[r['path']]['tokens'],candidate=r['tokens'],saved=b[r['path']]['tokens']-r['tokens'],status=r['status']))
changes=[dict(path=p,old=b[p]['tokens'],new=r['tokens'],sameWire=r['message']==b[p]['message']) for p,r in n.items() if r['message']!=b[p]['message']]
summary=dict(completedLanes=len(n),missing=sorted(b.keys()-n.keys()),completedTokens=sum(r['tokens'] for r in n.values()),changes=changes,paid=paid,paidWins=sum(x['saved']>0 and x['status']=='exact' for x in paid),native='NOT_RUN',novelty='NOT_CERTIFIED',speed=json.loads(Path('bench/x197/receipts/runtime-summary.json').read_text()),speedCaveat='Light overlapping tooling during portions; failed gate regardless. Not clean isolated causal evidence.',tscExit=int((R/'tsc-final.exit').read_text()),buildExit=int((R/'build-isolated.exit').read_text()),concurrentBuildExit=int((R/'build.exit').read_text()))
(R/'summary.json').write_text(json.dumps(summary,indent=2))
leaders={}
old=json.loads(Path('bench/x196/receipts/leaders.json').read_text())
for cat,v in old.items():
 rows=[]
 for x in v['rows']:
  if x['path'] not in n:continue
  t=n[x['path']]['tokens'];rows.append(dict(path=x['path'],raw=x['raw'],tokens=t,saved=x['raw']-t,savedPercent=100*(x['raw']-t)/x['raw']))
 leaders[cat]=dict(lanes=len(rows),expectedLanes=v['lanes'],tokens=sum(x['tokens'] for x in rows),absolute=max(rows,key=lambda x:x['saved']) if rows else None,relative=max(rows,key=lambda x:x['savedPercent']) if rows else None,rows=rows)
(R/'leaders.json').write_text(json.dumps(leaders,indent=2));print(json.dumps(summary,indent=2))
