import json,hashlib
from pathlib import Path
R=Path('bench/x196/receipts')
old={r['path']:r for r in map(json.loads,Path('bench/x195/receipts/frontier.jsonl').read_text().splitlines())};new={r['path']:r for r in map(json.loads,(R/'frontier.jsonl').read_text().splitlines())}
assert len(new)==29 and old.keys()==new.keys()
for p,r in new.items():assert r['tokens']==old[p]['tokens'] and r['message']==old[p]['message'] and r['decoded'].encode()==Path(p).read_bytes()
paid=[]
for p in sorted(R.glob('paid-[0-9][0-9].json')):
 r=json.loads(p.read_text());assert r['status']=='exact';paid.append(dict(path=r['path'],baseline=new[r['path']]['tokens'],candidate=r['tokens'],saved=new[r['path']]['tokens']-r['tokens']))
processes=json.loads((R/'paid-processes.json').read_text());assert len(processes)==10
heldout=[]
for p in sorted(R.glob('heldout-[0-9][0-9].json')):
 r=json.loads(p.read_text());assert r['status']=='complete';heldout.append(dict(path=r['path'],baseline=r['baseline'],candidate=r['candidate']['tokens']))
source=json.loads((R/'heldout-sources.json').read_text());assert source['codecSha256']==hashlib.sha256(Path('src/lib/omega/dekaphon.ts').read_bytes()).hexdigest()
for s in source['sources']:assert hashlib.sha256(Path(s['local']).read_bytes()).hexdigest()==s['sha256'] and not s['priorMatches']
leaders=json.loads(Path('bench/x195/receipts/leaders.json').read_text());(R/'leaders.json').write_text(json.dumps(leaders,indent=2))
summary=dict(canonicalLanes=29,canonicalTokens=sum(r['tokens'] for r in new.values()),identicalCanonical=True,paid=paid,paidTimeouts=sum(r['status']=='timeout' for r in processes),paidWins=sum(r['saved']>0 for r in paid),heldout=heldout,native='NOT_RUN',novelCodingPrimitive='NOT_ESTABLISHED',production=False,speed=json.loads((R/'runtime-summary.json').read_text()))
(R/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
files=[p for p in Path('bench/x196').rglob('*') if p.is_file() and (p.suffix!='.mjs' or p.name.endswith('-build.mjs')) and p.name!='hashes.json']+[Path('src/lib/omega/dekaphon.ts')]
(R/'hashes.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)},indent=2))
