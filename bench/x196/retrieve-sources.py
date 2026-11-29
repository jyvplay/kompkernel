import json,subprocess,base64,hashlib
from pathlib import Path
items=[('anthropics/zeta-23-lean','11b6c7e3c927df2658f513b6b68ea7f8929c62c5','zeta23/Zeta23/MV/Duality.lean'),('openai/math','3344da59991ed94f9ba711217b29c1d760badfa6','lean/OAI/Computability/Superstring/RequestAttachment.lean'),('openai/math','204e5f8f8a301d647f4bea76a5834e04fd2399ff','history.md')]
rows=[]
for repo,commit,path in items:
 r=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/contents/{path}?ref={commit}']));b=base64.b64decode(r['content']);f=Path('.cache/x196/research')/(repo.split('/')[0]+'-'+Path(path).name);f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b);rows.append(dict(repo=repo,commit=commit,path=path,file=str(f),sha256=hashlib.sha256(b).hexdigest(),kernel='NOT_RUN'))
Path('bench/x196/receipts/research-sources.json').write_text(json.dumps(rows,indent=2));print(rows)
