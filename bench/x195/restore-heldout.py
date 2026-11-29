"""Restore pinned heldout fixtures without changing the frozen selection."""
import json,base64,hashlib,subprocess
from pathlib import Path
for s in json.loads(Path('bench/x195/receipts/heldout-sources.json').read_text()):
 p=Path(s['file'])
 if not p.exists():
  r=json.loads(subprocess.check_output(['gh','api',f"repos/{s['repo']}/contents/{s['path']}?ref={s['commit']}"]));p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(base64.b64decode(r['content']))
 assert hashlib.sha256(p.read_bytes()).hexdigest()==s['sha256']
print('Four pinned source files verified')
