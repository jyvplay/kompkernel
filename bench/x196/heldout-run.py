import json,subprocess,time
from pathlib import Path
R=Path('bench/x196/receipts');rows=[]
for i,s in enumerate(json.loads((R/'heldout-sources.json').read_text())['sources']):
 out=str(R/f'heldout-{i:02}.json');start=time.monotonic()
 with (R/f'heldout-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=1000','bench/x196/heldout.mjs',s['local'],out],stdout=log,stderr=subprocess.STDOUT,timeout=180);status='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:status='timeout'
 rows.append(dict(path=s['local'],status=status,wallSeconds=time.monotonic()-start,capSeconds=180));(R/'heldout-processes.json').write_text(json.dumps(rows,indent=2));print(rows[-1],flush=True)
