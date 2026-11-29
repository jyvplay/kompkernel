import json,hashlib
from pathlib import Path
r=Path('bench/x199/receipts');old={x['path']:x for x in map(json.loads,Path('bench/x198/receipts/frontier.jsonl').read_text().splitlines())};new={x['path']:x for x in map(json.loads,(r/'frontier.jsonl').read_text().splitlines())}
for p,x in new.items():assert x['decoded'].encode()==Path(p).read_bytes()
paid=[json.loads(p.read_text()) for p in sorted(r.glob('paid-??.json'))];groups=[]
for kind,path in sorted({(x['kind'],x['path']) for x in paid}):
 a=[x for x in paid if x['kind']==kind and x['path']==path];valid=[x for x in a if x['status']=='exact'];best=min(valid,key=lambda x:x['tokens']) if valid else None;direct=min(a,key=lambda x:x['rank']);groups.append(dict(kind=kind,path=path,plans=len(a),exact=len(valid),baseline=old[path]['tokens'],directBestParentTokens=direct['tokens'],parentBestTokens=best['tokens'] if best else None,bestRank=best['rank'] if best else None,saved=old[path]['tokens']-best['tokens'] if best else None))
summary=dict(canonicalCompleted=len(new),canonicalTokens=sum(x['tokens'] for x in new.values()),missing=sorted(old.keys()-new.keys()),changed=[p for p,x in new.items() if x['message']!=old[p]['message']],paidTrials=len(paid),groups=groups,native='NOT_RUN',novelty='NOT_CERTIFIED',speed='NO_NEW_WHOLE_STACK_GAIN',tsc=int((r/'tsc.exit').read_text()),build=int((r/'build.exit').read_text()))
(r/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
if len(new)==29 and not summary['changed']:(r/'leaders.json').write_text(Path('bench/x198/receipts/leaders.json').read_text())
