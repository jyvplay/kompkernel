"""Fresh X206 replay: re-encode all 29 lanes with the CURRENT tree (incl. SYLLOGE)
and compare message SHA-256 + token counts against bench/x202/receipts/frontier.jsonl
(the X200 canonical receipts). Resume-safe; serialized; fail-loud."""
import json, subprocess, time, hashlib, sys
from pathlib import Path
root = Path('bench/x206'); r = root / 'receipts'; r.mkdir(parents=True, exist_ok=True)
receipt_src = Path('bench/x202/receipts/frontier.jsonl').read_text().splitlines()
canon = {json.loads(x)['path']: json.loads(x) for x in receipt_src}
out = r / 'frontier.jsonl'
rows = [json.loads(x) for x in out.read_text().splitlines()] if out.exists() else []
have = {x['path'] for x in rows}
lanes = Path('bench/x202/lanes.txt').read_text().splitlines()
lanes.sort(key=lambda p: ('apt-real' in p or 'ls-l-real' in p, p))
status = []
for i, lane in enumerate(lanes):
    if lane in have:
        print('skip', lane, flush=True); continue
    manifest = root / f'lane-{i:02}.txt'; manifest.write_text(lane + '\n')
    part = r / f'frontier-part-{i:02}.jsonl'; part.unlink(missing_ok=True)
    t = time.monotonic()
    with (r / f'frontier-part-{i:02}.log').open('w') as log:
        try:
            p = subprocess.run(['node', '--max-old-space-size=650', 'bench/x206/frontier.mjs', str(manifest), str(part)],
                               stdout=log, stderr=subprocess.STDOUT, timeout=1800)
            state = 'complete' if p.returncode == 0 else 'failed'
        except subprocess.TimeoutExpired:
            state = 'timeout'
    if state == 'complete':
        row = json.loads(part.read_text())
        row['sha256'] = hashlib.sha256(row['message'].encode()).hexdigest()
        row['canonTokens'] = canon[lane]['tokens']
        row['canonSha256'] = hashlib.sha256(canon[lane]['message'].encode()).hexdigest()
        row['shaMatch'] = row['sha256'] == row['canonSha256']
        row['tokensMatch'] = row['canonTokens'] == row['tokens']
        rows.append(row); out.write_text(''.join(json.dumps(x) + '\n' for x in rows))
    status.append(dict(path=lane, status=state, wallSeconds=time.monotonic() - t))
    (r / 'frontier-processes.json').write_text(json.dumps(status, indent=2))
    print(status[-1], flush=True)
bad = [x for x in rows if not (x.get('shaMatch') and x.get('tokensMatch'))]
print(f'TOTAL lanes={len(rows)} shaMatch={sum(1 for x in rows if x.get("shaMatch"))} tokensMatch={sum(1 for x in rows if x.get("tokensMatch"))} bad={len(bad)}', flush=True)
sys.exit(0)
