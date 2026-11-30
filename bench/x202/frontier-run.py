"""Fresh X202 replay (byte-identity audit of the X201 ariadne probe-loop change) of the canonical 29-lane frontier; serialized; resume-safe."""
import json,subprocess,time
from pathlib import Path
root=Path('bench/x202');r=root/'receipts';out=r/'frontier.jsonl'
rows=[json.loads(x) for x in out.read_text().splitlines()] if out.exists() else []
have={x['path'] for x in rows};status=[]
lanes=Path('bench/x202/lanes.txt').read_text().splitlines()
lanes.sort(key=lambda p:('apt-real' in p or 'ls-l-real' in p,p))
for i,lane in enumerate(lanes):
 if lane in have:
  print('skip', lane, flush=True); continue
 manifest=root/f'lane-{i:02}.txt';manifest.write_text(lane+'\n');part=r/f'frontier-part-{i:02}.jsonl';part.unlink(missing_ok=True);t=time.monotonic()
 with (r/f'frontier-part-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=650','bench/x202/frontier.mjs',str(manifest),str(part)],stdout=log,stderr=subprocess.STDOUT,timeout=1800)
   state='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:state='timeout'
 if state=='complete':
  row=json.loads(part.read_text());assert row['path']==lane;rows.append(row);out.write_text(''.join(json.dumps(x)+'\n' for x in rows))
 status.append(dict(path=lane,status=state,wallSeconds=time.monotonic()-t,capSeconds=1800));(r/'frontier-processes.json').write_text(json.dumps(status,indent=2));print(status[-1],flush=True)
