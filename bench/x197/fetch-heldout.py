import subprocess,json,hashlib
from pathlib import Path
root=Path('bench/x197');(root/'fixtures').mkdir(exist_ok=True);rows=[]
for repo,commit,path,name in [('git/git','acba8bf9753134d9bde89f94369f775838a8c5fe','Documentation/git-symbolic-ref.adoc','git-symbolic-ref.adoc'),('rust-lang/book','c976903459e37407cfa6964530ea3469957b3549','src/ch09-01-unrecoverable-errors-with-panic.md','ch09-01-unrecoverable-errors-with-panic.md')]:
 data=subprocess.check_output(['gh','api',f'repos/{repo}/contents/{path}?ref={commit}','-H','Accept: application/vnd.github.raw+json']);out=root/'fixtures'/name;out.write_bytes(data);digest=hashlib.sha256(data).hexdigest()
 matches=[]
 for p in Path('bench').rglob('*'):
  if p.is_file() and 'x197' not in p.parts and p.stat().st_size==len(data) and hashlib.sha256(p.read_bytes()).hexdigest()==digest:matches.append(str(p))
 rows.append(dict(repo=repo,commit=commit,path=path,local=str(out),bytes=len(data),sha256=digest,priorMatches=matches))
(root/'receipts/heldout-sources.json').write_text(json.dumps(dict(codecSha256=hashlib.sha256(Path('src/lib/omega/dromos.ts').read_bytes()).hexdigest(),sources=rows),indent=2));print(rows)
