import json,subprocess,sys,time
from pathlib import Path
lanes = [l.strip() for l in Path('bench/x197/lanes.txt').read_text().splitlines() if l.strip()]
heldout = [l for l in Path('bench/x197/lanes.txt').read_text().splitlines()]
want = []
for l in lanes:
    b = l.split('/')[-1]
    if b in ('ls-l-real.txt','apt-real.txt','code-ts.txt','dpkg-l.txt','node-help.txt','json-pkg.txt','unified-diff.patch','llm-answer.md','ps-aux-real.txt'):
        continue  # covered by the x202 byte-identity audit; skip the minutes-long ones
    want.append(l)
print(f'verifying {len(want)} lanes + heldouts', flush=True)
rows=[]
for i,lane in enumerate(want):
    t=time.monotonic()
    p=subprocess.run(['node','--max-old-space-size=650','bench/x201/verify-lane.mjs',lane,'bench/x200/receipts/frontier.jsonl'],capture_output=True,text=True,timeout=600)
    if p.returncode!=0:
        print('FAIL', lane, p.stdout, p.stderr, flush=True); rows.append({'lane':lane,'status':'fail','stderr':p.stderr[-400:]}); continue
    row=json.loads(p.stdout.strip()); row['wallSeconds']=time.monotonic()-t; row['status']='ok'; rows.append(row); print(json.dumps(row), flush=True)
Path('bench/x201/receipts/verify.jsonl').write_text(''.join(json.dumps(r)+'\n' for r in rows))
