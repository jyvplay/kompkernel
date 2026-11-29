import json,subprocess,concurrent.futures,time
from pathlib import Path
root=Path('bench/x199');r=root/'receipts';jobs=[]
for kind,screen,names in [('epomeno',json.loads(Path('bench/x198/receipts/screen.json').read_text()),['email-thread.txt','llm-answer.md','kb-article.txt','ps-real.txt']),('diakenon',json.loads((r/'screen.json').read_text())['rows'],['email-thread.txt','ps-real.txt','findmnt.txt','unified-diff.patch'])]:
 for x in screen:
  if Path(x['path']).name not in names:continue
  for rank,p in enumerate(x['plans']):
   i=len(jobs);job=dict(kind=kind,path=x['path'],mode='all-plans',rank=rank,k=p['k'],folded=p['folded'],directTokens=p['tokens'],output=str(r/f'paid-{i:02}.json'))
   f=root/f'job-{i:02}.json';f.write_text(json.dumps(job));jobs.append((i,f,job))
def run(item):
 i,f,job=item;t=time.monotonic()
 Path(job['output']).unlink(missing_ok=True) # A timed-out rerun must not inherit an old success.
 with (r/f'paid-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=650',str(root/'worker.mjs'),str(f)],stdout=log,stderr=subprocess.STDOUT,timeout=180)
   status='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:status='timeout'
 return dict(path=job['path'],mode=job['mode'],output=job['output'],status=status,wallSeconds=time.monotonic()-t,capSeconds=180)
results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
 for future in concurrent.futures.as_completed([pool.submit(run,j) for j in jobs]):
  result=future.result()
  results.append(result);(r/'paid-processes.json').write_text(json.dumps(results,indent=2));print(result,flush=True)
