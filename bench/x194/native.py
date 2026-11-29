"""Freeze source-blind basic-chat prompts. Does NOT call any model."""
import json,hashlib
from pathlib import Path
root=Path('bench/x194');public=root/'native/public';public.mkdir(parents=True,exist_ok=True)
manifest=[]
for f in sorted((root/'receipts').glob('paid-[0-9][0-9].json')):
 p=json.loads(f.read_text());name=f.stem
 (public/(name+'.txt')).write_text(p['message'])
 source=Path(p['path']).read_bytes()
 manifest.append(dict(id=name,prompt=str(public/(name+'.txt')),promptSHA256=hashlib.sha256(p['message'].encode()).hexdigest(),expectedSHA256=hashlib.sha256(source).hexdigest(),source=p['path']))
(root/'native/grader-manifest.json').write_text(json.dumps(manifest,indent=2))
(root/'native/status.json').write_text(json.dumps(dict(status='NOT_RUN',prompts=len(manifest),actualTrials=0,reason='No native model endpoint exposed. Public prompts contain only paid wire; private grading manifest is not model input.',conditions='One user message, no special system prompt, skills, tools, training or source access. Compare returned UTF-8 bytes exactly; no whitespace cleanup.'),indent=2))
print('Frozen prompts:',len(manifest),'actual model trials: 0')
