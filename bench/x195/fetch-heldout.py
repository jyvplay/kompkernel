"""Retrieve complete repository documents after freezing candidate source hash."""
import base64,hashlib,json,subprocess
from pathlib import Path
root=Path('bench/x195');out=root/'fixtures';out.mkdir(exist_ok=True)
sha=hashlib.sha256(Path('src/lib/omega/tomografi.ts').read_bytes()).hexdigest();records=[]
for repo,path in [('git/git','Documentation/git-worktree.adoc'),('rust-lang/book','src/ch15-05-interior-mutability.md')]:
 commit=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/commits?per_page=1']))[0]['sha']
 response=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/contents/{path}?ref={commit}']))
 data=base64.b64decode(response['content']);file=out/(repo.replace('/','_')+'-'+Path(path).name);file.write_bytes(data)
 records.append(dict(repo=repo,path=path,commit=commit,file=str(file),bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),codecSHA256BeforeRetrieval=sha))
(root/'receipts/heldout-sources.json').write_text(json.dumps(records,indent=2));print(records)
