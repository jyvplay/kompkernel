import json
from pathlib import Path
r=Path('bench/x193/receipts')
def lines(p):return [json.loads(s) for s in Path(p).read_text().splitlines()]
front=lines(r/'frontier.jsonl');old={x['path']:x for x in lines('bench/x192/receipts/frontier.jsonl')};assert len(front)==29 and len({x['path'] for x in front})==29
for x in front:
 assert x['message']==old[x['path']]['message'] and x['tokens']==old[x['path']]['tokens']
 assert x['decoded'].encode()==Path(x['path']).read_bytes()
base={x['path']:x['tokens'] for x in front};paid=[];heldout=json.loads((r/'heldout-baselines.json').read_text())
for x in heldout:
 if x['status']=='complete':base[x['path']]=x['tokens']
for f in sorted(r.glob('paid-[0-9][0-9].json')):
 x=json.loads(f.read_text());paid.append(dict(file=str(f),path=x['path'],mode=x['mode'],width=x['width'],tokens=x['tokens'],baseline=base.get(x['path']),status=x['status']))
processes=json.loads((r/'paid-processes.json').read_text())+json.loads((r/'extra-processes.json').read_text());assert len(processes)==27
assert len(paid)==sum(x['status']=='complete' for x in processes)
summary=dict(frontier=dict(identicalWires=29,tokens=sum(x['tokens'] for x in front)),paid=paid,processes=processes,heldoutBaselines=heldout,wins=[x for x in paid if x['status']=='exact' and x['baseline'] is not None and x['tokens']<x['baseline']],broadAccepted=False,native='NOT_RUN',novelty='NOT_ESTABLISHED',speed=json.loads((r/'runtime-summary.json').read_text()))
(r/'summary.json').write_text(json.dumps(summary,indent=2))
leaders=json.loads(Path('bench/x192/receipts/leaders.json').read_text())
for group in leaders.values():
 for row in group['rows']:assert base[row['path']]==row['tokens']
(r/'leaders.json').write_text(json.dumps(leaders,indent=2));print(json.dumps(summary,indent=2))
