"""Bounded post-repair replay; serialized to constrain memory. Resume successes."""
import json,subprocess,time
from pathlib import Path
root=Path('bench/x198');r=root/'receipts';out=r/'frontier.jsonl'
rows=[json.loads(x) for x in out.read_text().splitlines()] if out.exists() else []
have={x['path'] for x in rows};status=[]
lanes=Path('bench/x197/lanes.txt').read_text().splitlines()
# Expensive listing lanes last; nothing is scored as a tie on timeout.
lanes.sort(key=lambda p:('apt-real' in p or 'ls-l-real' in p,p))
for i,lane in enumerate(lanes):
 if lane in have:continue
 manifest=root/f'lane-{i:02}.txt';manifest.write_text(lane+'\n');part=r/f'frontier-part-{i:02}.jsonl';part.unlink(missing_ok=True);t=time.monotonic()
 with (r/f'frontier-part-{i:02}.log').open('w') as log:
  try:
   p=subprocess.run(['node','--max-old-space-size=650','bench/x197/repaired-frontier.mjs',str(manifest),str(part)],stdout=log,stderr=subprocess.STDOUT,timeout=180)
   state='complete' if p.returncode==0 else 'failed'
  except subprocess.TimeoutExpired:state='timeout'
 if state=='complete':
  row=json.loads(part.read_text());assert row['path']==lane;rows.append(row);out.write_text(''.join(json.dumps(x)+'\n' for x in rows))
 status.append(dict(path=lane,status=state,wallSeconds=time.monotonic()-t,capSeconds=180));(r/'frontier-processes.json').write_text(json.dumps(status,indent=2));print(status[-1],flush=True)
