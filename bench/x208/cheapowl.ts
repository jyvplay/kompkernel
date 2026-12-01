/**
 * X208 CHEAPOWL probe, PREREGISTRATION.
 * Mechanism: the frontier wires emit CHIRON rule tables. Every rule costs one
 * glyph PER REFERENCE in the tail/body plus the tape itself; o200k prices
 * glyph codepoints differently per script (x108 measured per-100-glyph-run
 * costs of khmer 0.66, myanmar 0.67, katakana 0.79, cyrillic 0.87, arabic 0.92,
 * polyglot 0.93, hangul 1.00). The encoder picks the alphabet by collision
 * count only, never by price per glyph. CHEAPOWL re-emits the same tape with
 * glyph codepoints drawn from the cheapest sufficient pool, direct index order,
 * verifying (a) remapped wire decodes to the SAME expansion as the original
 * (chironDecode equality end-to-end), (b) no candidate codepoint collides with
 * any literal codepoint in tape/body, (c) all slots are exactly 1 token.
 * Fail-closed: any refusal -> lane rejected, frontier ships unchanged.
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { countTokens, encodeIds } from '../../src/lib/omega/bpe';
import { prologosEncode } from '../../src/lib/omega/prologos';
import { CHIRON_SCRIPTS, chironInScript, chironParseTape, chironDecode } from '../../src/lib/omega/chiron';

const pool = (s: typeof CHIRON_SCRIPTS[number]): number[] => {
  if (s.ranges) return s.ranges.flatMap(([a,b]) => { const r:number[]=[]; for (let cp=a; cp<b; cp++) r.push(cp); return r; });
  const r:number[]=[]; for (let cp=s.lo; cp<s.hi; cp++) r.push(cp); return r;
};

const x204 = new Map<string,{tokens:number}>();
for (const line of fs.readFileSync('bench/x204/verify.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x204.set(d.path, { tokens: d.tokens });
}

// candidate pools, cheapest first (prior; actual choice re-measured per lane)
const order = ['khmer','myanmar','katakana','arabic','cyrillic','union2','union5'];

const lanes = process.argv.slice(2);
const results: string[] = [];
for (const p of lanes) {
  const t0 = Date.now();
  const text = fs.readFileSync(p, 'utf8');
  const base = prologosEncode(text, 'o200k_base');
  const wire = base.message;
  const x2 = x204.get(p)!;
  const si = wire.indexOf('§'), ei = wire.indexOf('¶', si);
  if (si < 0 || ei < 0) { console.log(`SKIP-NOENVELOPE ${p}`); continue; }
  const header = wire.slice(0, si + 1);
  const tape = wire.slice(si + 1, ei);
  const tail = wire.slice(ei + 1);
  const first = tape[0].codePointAt(0)!;
  const script = CHIRON_SCRIPTS.find(s => chironInScript(s, first));
  if (!script) { console.log(`SKIP-NOSCRIPT ${p}`); continue; }
  const rules = chironParseTape(tape, script);
  if (!rules) { console.log(`SKIP-PARSE ${p}`); continue; }
  const n = rules.length;
  const glyphs = rules.map(r => r.glyph);
  const usedLiterals = new Set<number>();
  for (const ch of tape + tail) usedLiterals.add(ch.codePointAt(0)!);
  let best = { name: 'none', wire: '', tok: Infinity };
  for (const name of order) {
    if (name === script.name) continue;
    const cand = CHIRON_SCRIPTS.find(s => s.name === name)!;
    const cps = pool(cand);
    // free slots = not used as literal in wire + exactly 1 token
    const free: number[] = [];
    for (const cp of cps) {
      if (usedLiterals.has(cp)) continue;
      if (encodeIds(String.fromCodePoint(cp), 'o200k_base').length !== 1) continue;
      free.push(cp);
      if (free.length >= n) break;
    }
    if (free.length < n) { console.error(`  ${name}: insufficient free single-token slots free=${free.length} need=${n}`); continue; }
    const map = new Map<string, string>(glyphs.map((g, i) => [g, String.fromCodePoint(free[i])]));
    const remap = (s: string) => [...s].map(ch => map.get(ch) ?? ch).join('');
    const rewired = header + remap(tape) + '¶' + remap(tail);
    // euro/KLIMAX wires carry their own header before §; chironDecode only understands
    // wires starting with §, so compare the §… segment on both sides. Identical expansion
    // of that segment implies every downstream parent layer sees identical bytes.
    const before = chironDecode(wire.slice(si)), after = chironDecode(rewired.slice(si));
    if (after !== before) {
      let i0 = -1; for (let i=0;i<Math.min(after.length, before.length);i++) if (after.charCodeAt(i) !== before.charCodeAt(i)) { i0 = i; break; }
      console.error(`  ${name}: decode mismatch at ${i0}\n    before: ${JSON.stringify(before.slice(Math.max(0,(i0|i0)-20), (i0|i0)+20))}\n    after : ${JSON.stringify(after.slice(Math.max(0,(i0|i0)-20), (i0|i0)+20))}`);
      continue;
    }
    if (!isUtf8TransportStableish(rewired)) continue;
    const tok = countTokens(rewired, 'o200k_base');
    if (tok < best.tok) best = { name, wire: rewired, tok };
  }
  const parent = x2.tokens;
  const delta = best.tok === Infinity ? 0 : parent - best.tok;
  const refset = new Set(glyphs); const refs = [...tail].filter(c => refset.has(c)).length;
  console.log(`LANE rules=${n} script=${script.name} refs=${refs} prologos=${parent} best=${isFinite(best.tok) ? best.tok : 'none'} (${best.name}) delta=${delta} exact=${best.tok !== Infinity} +${Date.now()-t0}ms ${p}`);
  results.push(p);
}
function isUtf8TransportStableish(t: string): boolean { for (let i=0;i<t.length;i++){const c=t.charCodeAt(i); if(c>=0xd800&&c<=0xdbff){const d=t.charCodeAt(++i); if(!(d>=0xdc00&&d<=0xdfff)) return false;} else if(c>=0xdc00&&c<=0xdfff) return false;} return true; }
