import json,subprocess,concurrent.futures,time
from pathlib import Path
root=Path('bench/x193');r=root/'receipts';screen=json.loads((r/'screen.json').read_text())['rows']
jobs=[]
# Distinct parent representations, selected without consulting parent outcomes.
for x in screen:
 if Path(x['path']).name not in ['email-thread.txt','kb-article.txt','llm-answer.md','ps-real.txt','ps-aux-real.txt','node-help.txt','code-ts.txt','findmnt.txt']:continue
 primary=x['plans'][0] if x['plans'] else None
 if primary is None:continue
 candidates=[]
 for width in [2,16]:
  p=next((p for p in x['plans'] if p['width']==width and p['folded']!=primary['folded']),None)
  if p and not any(q['folded']==p['folded'] for q in candidates):candidates.append(p)
 for p in candidates:
  i=10+len(jobs);job=dict(path=x['path'],mode='alternative-width',folded=p['folded'],sites=p['sites'],width=p['width'],contract=p['contract'],output=str(r/f'paid-{i:02}.json'))
  f=root/f'job-{i:02}.json';f.write_text(json.dumps(job));jobs.append((i,f,job))
for x in json.loads((r/'heldout.json').read_text())['rows']:
 if not x['plans']:continue
 p=x['plans'][0];i=10+len(jobs);job=dict(path=x['path'],mode='fresh-source',folded=p['folded'],sites=p['sites'],width=p['width'],contract=p['contract'],output=str(r/f'paid-{i:02}.json'));f=root/f'job-{i:02}.json';f.write_text(json.dumps(job));jobs.append((i,f,job))
def run(item):
 i,f,job=item;t=time.monotonic()
 Path(job['output']).unlink(missing_ok=True) # A timed-out rerun must not inherit an old success.
 with (r/f'paid-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=1000',str(root/'worker.mjs'),str(f)],stdout=log,stderr=subprocess.STDOUT,timeout=180)
   status='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:status='timeout'
 return dict(path=job['path'],mode=job['mode'],output=job['output'],status=status,wallSeconds=time.monotonic()-t,capSeconds=180)
results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 for future in concurrent.futures.as_completed([pool.submit(run,j) for j in jobs]):
  result=future.result()
  results.append(result);(r/'extra-processes.json').write_text(json.dumps(results,indent=2));print(result,flush=True)
