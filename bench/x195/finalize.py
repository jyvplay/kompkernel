import json,hashlib
from pathlib import Path
R=Path('bench/x195/receipts')
old={r['path']:r for r in map(json.loads,Path('bench/x194/receipts/frontier.jsonl').read_text().splitlines())}
new={r['path']:r for r in map(json.loads,(R/'frontier.jsonl').read_text().splitlines())}
assert len(new)==29 and old.keys()==new.keys()
for path,r in new.items():assert r['tokens']==old[path]['tokens'] and r['message']==old[path]['message'] and r['decoded'].encode()==Path(path).read_bytes()
rows=json.loads((R/'screen.json').read_text());supported=[r for r in rows if r['result']];wins=[dict(path=r['path'],baseline=r['baseline'],tokens=r['result']['tokens'],saved=r['baseline']-r['result']['tokens']) for r in supported if r['result']['tokens']<r['baseline']]
for r in rows:assert r['parent']==new[r['path']]['message']
leaders=json.loads(Path('bench/x194/receipts/leaders.json').read_text());(R/'leaders.json').write_text(json.dumps(leaders,indent=2))
optional={}
for category,v in leaders.items():
 totals=sum(next((r['result']['tokens'] for r in supported if r['path']==p['path']),p['tokens']) for p in v['rows']);optional[category]=dict(canonical=v['tokens'],optional=totals,lanes=v['lanes'])
heldout=[]
for f in sorted(R.glob('heldout-[0-9][0-9].json')):
 r=json.loads(f.read_text());heldout.append(dict(path=r['path'],baseline=r['baseline'],candidate=r['candidate']['tokens'] if r['candidate'] else None))
summary=dict(canonicalLanes=29,canonicalTokens=sum(r['tokens'] for r in new.values()),identicalCanonical=True,supported=len(supported),unsupported=len(rows)-len(supported),prices=sum(r['result']['prices'] for r in supported),wins=wins,cutWinningMoves=sum(len([m for m in q['moves'] if m['kind'].startswith('cut:')]) for r in supported for q in r['result']['rounds']),categories=optional,heldout=heldout,native='NOT_RUN',novelCodingPrimitive='NOT_ESTABLISHED',production=False)
(R/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
# New heldout bytes versus previous per-experiment fixture bytes.
known={hashlib.sha256(p.read_bytes()).hexdigest():str(p) for p in Path('bench').glob('x*/fixtures/*') if p.is_file() and 'x195' not in str(p)}
sources=json.loads((R/'heldout-sources.json').read_text());code=hashlib.sha256(Path('src/lib/omega/tomografi.ts').read_bytes()).hexdigest()
for s in sources:assert s['codecSHA256BeforeRetrieval']==code and hashlib.sha256(Path(s['file']).read_bytes()).hexdigest()==s['sha256']
(R/'heldout-novelty.json').write_text(json.dumps([{**s,'previousFixtureHashMatch':known.get(s['sha256'])} for s in sources],indent=2))
files=[p for p in Path('bench/x195').rglob('*') if p.is_file() and (p.suffix!='.mjs' or p.name.endswith('-build.mjs')) and p.name!='hashes.json']+[Path('src/lib/omega/tomografi.ts')]
(R/'hashes.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)},indent=2))
