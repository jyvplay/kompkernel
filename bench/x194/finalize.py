import json,hashlib
from pathlib import Path
R=Path('bench/x194/receipts')
old={p['path']:p for p in map(json.loads,Path('bench/x193/receipts/frontier.jsonl').read_text().splitlines())}
new={p['path']:p for p in map(json.loads,(R/'frontier.jsonl').read_text().splitlines())}
assert len(new)==29 and new.keys()==old.keys()
for name,p in new.items():
 assert p['message']==old[name]['message'] and p['tokens']==old[name]['tokens']
 assert p['decoded']==Path(name).read_text()
paid=[]
for f in sorted(R.glob('paid-[0-9][0-9].json')):
 p=json.loads(f.read_text());assert p['status']=='exact'
 paid.append(dict(path=p['path'],tokens=p['tokens'],baseline=old[p['path']]['tokens'],delta=p['tokens']-old[p['path']]['tokens']))
leaders=json.loads(Path('bench/x193/receipts/leaders.json').read_text())
(R/'leaders.json').write_text(json.dumps(leaders,indent=2))
summary=dict(canonicalLanes=len(new),canonicalTokens=sum(p['tokens'] for p in new.values()),identicalWires=True,paid=paid,paidWins=sum(p['delta']<0 for p in paid),processes=json.loads((R/'paid-processes.json').read_text()),unitChecks=json.loads((R/'screen.json').read_text())['checks'],portfolioChecks=json.loads((R/'portfolio.json').read_text())['checks'],native='NOT_RUN',novelty='NOT_ESTABLISHED',production=False)
(R/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
files=[p for p in Path('bench/x194').rglob('*') if p.is_file() and (p.suffix!='.mjs' or p.name.endswith('-build.mjs')) and p.name!='hashes.json']+[Path('src/lib/omega/protaxis.ts')]
(R/'hashes.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)},indent=2))
