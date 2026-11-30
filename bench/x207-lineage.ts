import * as fs from 'node:fs';
import { countTokens } from '../src/lib/omega/bpe';

const CONTRACT = '¦N = first N bytes of the line above, then the rest.\n';
const SEP_LINES = (t: string) => t.split('\n');
function fold(text: string, minLcp = 8): { msg: string; ok: boolean; affected: number } {
  const lines = SEP_LINES(text);
  const out: string[] = [lines[0]!];
  let affected = 0;
  for (let i = 1; i < lines.length; i++) {
    const prev = lines[i - 1]!, cur = lines[i]!;
    let k = 0; const m = Math.min(prev.length, cur.length);
    while (k < m && prev[k] === cur[k]) k++;
    const rest = cur.slice(k);
    const marker = `¦${k} `;
    if (k >= minLcp && countTokens(marker + rest, 'o200k_base') < countTokens(cur, 'o200k_base')) {
      out.push(marker + rest); affected++;
    } else out.push(cur);
  }
  return { msg: CONTRACT + out.join('\n'), ok: true, affected };
}
function unfold(msg: string): string {
  const lines = msg.split('\n');
  const body = lines.slice(1);
  const out: string[] = [body[0]!];
  for (let i = 1; i < body.length; i++) {
    const m = /^¦(\d+) ([\s\S]*)$/.exec(body[i]!);
    if (m) {
      const n = Number(m[1]);
      out.push(out[i - 1]!.slice(0, n) + m[2]);
    } else out.push(body[i]!);
  }
  return out.join('\n');
}
const receipts = new Map<string, number>();
for (const line of fs.readFileSync('bench/x200/receipts/frontier.jsonl', 'utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); receipts.set(d.path, d.tokens);
}
let totSave = 0;
for (const p of fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n')) {
  const text = fs.readFileSync(p, 'utf8');
  const t = Date.now();
  const { msg, affected } = fold(text);
  const back = unfold(msg);
  const exact = back === text;
  const tok = countTokens(msg, 'o200k_base');
  const base = countTokens(text, 'o200k_base');
  const fr = receipts.get(p);
  const win = exact && tok < (fr ?? Infinity);
  if (win) totSave += (fr! - tok);
  console.log(`${win ? 'WIN ' : exact ? '     ' : 'FAIL'} msg=${String(tok).padStart(5)} identity=${String(base).padStart(5)} frontier=${fr} affected=${affected} exact=${exact} ${p}`);
}
console.log('TOTAL win tokens vs frontier (sum over winning lanes):', totSave);
