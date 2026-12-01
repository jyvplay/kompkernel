/**
 * X208 TAXIARCHIS probe: per-codepoint o200k cost of every CHIRON pool slot,
 * and the potential saving of (a) frequency-ranked slot permutation inside the
 * current pool, and (b) switching to the cheapest sufficiently large pool,
 * ranked by measured per-codepoint cost, frequency-aligned to usage.
 * Wire parsing only — no re-emission yet. Fail-safe: prints UNADJUDICATED if a
 * lane's tape uses operators we do not parse.
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { encodeIds } from '../../src/lib/omega/bpe';
import { prologosEncode } from '../../src/lib/omega/prologos';
import { CHIRON_SCRIPTS, chironInScript, chironParseTape } from '../../src/lib/omega/chiron';

const pool = (s: {lo:number;hi:number;ranges?:[number,number][]}): number[] => {
  if (s.ranges) return s.ranges.flatMap(([a,b]) => { const r:number[]=[]; for (let cp=a; cp<b; cp++) r.push(cp); return r; });
  const r:number[]=[]; for (let cp=s.lo; cp<s.hi; cp++) r.push(cp); return r;
};

const lanes = process.argv.slice(2);
for (const p of lanes) {
  const t0 = Date.now();
  const text = fs.readFileSync(p, 'utf8');
  const base = prologosEncode(text, 'o200k_base');
  const wire = base.message;
  // find the tape: starts after first '§', ends at next '¶'
  const si = wire.indexOf('§'), ei = wire.indexOf('¶', si);
  if (si < 0 || ei < 0) { console.log(`NOENVELOPE ${p}`); continue; }
  const tape = wire.slice(si + 1, ei);
  const body = wire.slice(ei + 1);
  const first = tape.codePointAt(0)!;
  let script = CHIRON_SCRIPTS.find(s => chironInScript(s, first));
  if (!script) { console.log(`NOSCRIPT ${p}`); continue; }
  const rules = chironParseTape(tape, script);
  if (!rules) { console.log(`OPSORPARSE ${p}`); continue; }
  // count ref occurrences in body + in later rule values (the decoder expands recursively)
  const use = new Map<string, number>();
  for (const r of rules) use.set(r.glyph, 0);
  // count in body (single codepoint scan; glyphs are single codepoints)
  for (const ch of body) { const n = use.get(ch); if (n !== undefined) use.set(ch, n + 1); }
  // count in rule values (values may reference earlier glyphs)
  for (const r of rules) for (const ch of r.raw) { const n = use.get(ch); if (n !== undefined) use.set(ch, n + 1); }
  // current per-slot cost
  const slots = pool(script);
  const slotCost = new Map<number, number>(slots.map(cp => [cp, encodeIds(String.fromCodePoint(cp), 'o200k_base').length]));
  const used = [...use.keys()];
  const usedSet = new Set(used);
  // current assignment cost: which slot each glyph currently occupies — we don't know emission order, but since
  // cost is a function of the codepoint alone, current cost = sum over used glyphs of tok(glyph)
  const cur = used.reduce((s, g) => s + (slotCost.get(g.codePointAt(0)!) ?? 99) * use.get(g)!, 0);
  // optimal assignment: pair most-used rules with cheapest UNUSED slots (rearrangement inequality),
  // keeping glyphs exactly once each. glyphs used = |rules|; choose cheapest |rules| slots from pool.
  const sortedRules = [...used].sort((a, b) => use.get(b)! - use.get(a)!);
  // cheapest |rules| slots in the pool (by measured per-codepoint cost)
  const cheapSlots = [...slots].sort((a, b) => slotCost.get(a)! - slotCost.get(b)!).slice(0, sortedRules.length);
  let opt = 0;
  for (let i = 0; i < sortedRules.length; i++) opt += use.get(sortedRules[i])! * slotCost.get(cheapSlots[i])!;
  // pool switch candidates: union pools & dense small blocks, cheapest |rules| slots, collision-free vs body literal text codepoints
  const bodyCodepoints = new Set([...body].map(ch => ch.codePointAt(0)!));
  let bestAlt = Infinity, bestName = '-';
  for (const s2 of CHIRON_SCRIPTS) {
    const p2 = pool(s2);
    if (p2.length < sortedRules.length) continue;
    const c2 = new Map<number, number>(p2.map(cp => [cp, encodeIds(String.fromCodePoint(cp), 'o200k_base').length]));
    const free = [...p2].sort((a, b) => c2.get(a)! - c2.get(b)!).filter(cp => !bodyCodepoints.has(cp));
    if (free.length < sortedRules.length) continue;
    let tot = 0;
    for (let i = 0; i < sortedRules.length; i++) tot += use.get(sortedRules[i])! * c2.get(free[i])!;
    if (tot < bestAlt) { bestAlt = tot; bestName = s2.name; }
  }
  console.log(`${p} rules=${rules.length} script=${script.name} refs=${used.reduce((s,g)=>s+use.get(g)!,0)} cur=${cur} perm-in-pool=${opt} (Δ${cur-opt}) best-alt=${bestAlt} (${bestName}, Δ${cur-bestAlt}) +${Date.now()-t0}ms`);
}
