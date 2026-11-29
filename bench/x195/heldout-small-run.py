import json,subprocess,concurrent.futures,time
from pathlib import Path
R=Path('bench/x195/receipts');sources=json.loads((R/'heldout-sources.json').read_text())
def run(item):
 i,r=item;out=R/f'heldout-{i:02}.json';out.unlink(missing_ok=True);t=time.monotonic()
 with (R/f'heldout-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=1100','bench/x195/heldout.mjs',r['file'],str(out)],stdout=log,stderr=subprocess.STDOUT,timeout=180);status='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:status='timeout'
 return dict(path=r['file'],status=status,seconds=time.monotonic()-t,capSeconds=180)
rows=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 for r in pool.map(run,enumerate(sources[2:],start=2)):
  rows.append(r);(R/'heldout-small-processes.json').write_text(json.dumps(rows,indent=2));print(r,flush=True)
