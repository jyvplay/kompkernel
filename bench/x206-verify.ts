import * as fs from 'node:fs';
import { syllogeEncode } from '../src/lib/omega/sylloge';
const lanes = fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line);
  receipts.set(d.path ?? d.lane ?? d.file, d.tokens ?? d.messageTokens);
}
const out = fs.createWriteStream('bench/x206/receipts/sylloge-all-29.jsonl');
let applied = 0, wins = 0;
for (const p of lanes) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const r = syllogeEncode(text, 'o200k_base');
  const frontier = receipts.get(p);
  const exact = r.decoded === text;
  const win = exact && r.applied && frontier !== undefined && r.messageTokens < frontier;
  if (r.applied) applied++; if (win) wins++;
  const rec = { path: p, syllogeTokens: r.messageTokens, frontierTokens: frontier, applied: r.applied, exact, winVsFrontier: win, ms: Date.now()-t, notes: r.notes };
  out.write(JSON.stringify(rec) + '\n');
  console.log(`${r.applied?'APPLY':'ident'} sylloge=${String(r.messageTokens).padStart(5)} frontier=${frontier} exact=${exact} win=${win} ${p}`);
}
out.end();
console.log(`SUMMARY applied=${applied} wins=${wins} lanes=${lanes.length}`);
