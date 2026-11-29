import subprocess,json,time
from pathlib import Path
start=time.monotonic();status='NOT_RUN'
with Path('bench/x197/receipts/repaired-paid-04.log').open('w') as log:
 try:
  p=subprocess.run(['node','--max-old-space-size=1000','bench/x197/repaired-worker.mjs','bench/x197/repaired-job-04.json'],stdout=log,stderr=subprocess.STDOUT,timeout=300);status='complete' if p.returncode==0 else 'failed'
 except subprocess.TimeoutExpired:status='timeout'
Path('bench/x197/receipts/repaired-paid-process.json').write_text(json.dumps(dict(status=status,wallSeconds=time.monotonic()-start,capSeconds=300,reason='Rerun actual parent after invalid dot-for-comma shorthand removed'),indent=2));print(status)
