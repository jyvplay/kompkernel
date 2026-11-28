"""Fresh full-parent comparison, no synthetic or raw baseline substitution."""
import json,subprocess,time
from pathlib import Path
root=Path('bench/x193');r=root/'receipts';rows=[]
for i,x in enumerate(json.loads((r/'heldout-sources.json').read_text())):
 manifest=root/f'heldout-lane-{i}.txt';manifest.write_text(x['file']+'\n');out=r/f'heldout-baseline-{i}.jsonl';out.unlink(missing_ok=True);t=time.monotonic()
 with (r/f'heldout-baseline-{i}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=1400',str(root/'frontier.mjs'),str(manifest),str(out)],stdout=log,stderr=subprocess.STDOUT,timeout=180);status='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:status='timeout'
 row=dict(path=x['file'],status=status,wallSeconds=time.monotonic()-t,capSeconds=180)
 if status=='complete':
  v=[json.loads(s) for s in out.read_text().splitlines()];assert len(v)==1 and v[0]['path']==x['file'];assert v[0]['decoded'].encode()==Path(x['file']).read_bytes();row.update(tokens=v[0]['tokens'],file=str(out))
 rows.append(row);(r/'heldout-baselines.json').write_text(json.dumps(rows,indent=2));print(row,flush=True)
