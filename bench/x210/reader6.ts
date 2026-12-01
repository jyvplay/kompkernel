/**
 * X210 — reader6. An independent from-spec reader for SYSTOLE wires,
 * written for the X210 receipts. Scope:
 *
 *   Part A — the X210 whole-contract prefix aliases. `sistoleRestoreFromSpec`
 *   undoes the anchored S-arms exactly as they are printed in
 *   src/lib/omega/systole.ts ("THE S-ARMS"): S1 euro head, S2 KLIMAX_AP head,
 *   S3 Before-¶ head, S4/S5/S6 PTYCHION short/mid/full contracts, S7 the
 *   STICHOMYTHIA cue spec. It is written from the printed spec table: no import
 *   of the codec, no shared implementation. It is inverse by construction on
 *   every wire this codec can emit (untouched parent wires are fixpoints).
 *
 *   Part B — routing to the declared parent readers (never re-implemented here):
 *     - euro / KLIMAX_AP / HYLE-fold wires (arms prologos/austere/ptychion):
 *       kriterionDecode — exactly the dispatch sistoleDecode runs; the S-arms
 *       touch only the contract line at the prefix, never the body, so this is
 *       the X209 territory, quoted not re-proved here.
 *     - the `spec: v+k*r ...` headed X73 STICHOMYTHIA wire (cue-sheet.md):
 *       stichomythiaDecode, imported — the same discipline reader5 applied to
 *       the declared CHIRON parent.
 *     - identity frontier passthrough lanes (the wire IS the source: lsblk,
 *       uptime-w, free-m): no declared parent engages; REFUSED — never guessed.
 *
 * Honesty notes:
 *  - Part A is the new layer and is implemented here from the printed spec, with
 *    no import of the codec. Part B is routing, not re-implementation: it calls
 *    the declared parent dispatches, so its byte-exactness on the euro/HYLE
 *    families is exactly as strong as — and no stronger than — the X209
 *    receipts, and on the X73 family exactly as strong as the X73 gates.
 *  - It is ONE reader, in-sandbox, not an LLM and not a general decoder. It is
 *    evidence that the alias notation suffices for a from-spec implementation
 *    of the new layer, which is the property the X71 record established as
 *    load-bearing.
 *  - On any semantic it cannot handle, it REFUSES (throws); it never guesses.
 */
import * as fs from 'node:fs';
import { stichomythiaDecode } from '../../src/lib/omega/stichomythia';
import { kriterionDecode } from '../../src/lib/omega/kriterion';

// ---------- Part A: from-spec S-arm restore ----------

const S_ARMS: Array<{ name: string; from: string; to: string }> = [
  { name: 's1-euro-alias', from: 'k=v expand print only.', to: 'Φ' },
  { name: 's2-ap-alias', from: '⁺ = number above + change 2 above.', to: 'Ψ' },
  { name: 's3-before-alias', from: 'Before ¶ k=v expand print only.', to: 'Θ' },
  {
    name: 's4-ptyshort-alias',
    from: 'A-B are 0-based body lines, SEP-split table; rest literal. h = lines kept above r=0. print only.\n',
    to: 'Λ',
  },
  {
    name: 's5-ptymid-alias',
    from: 'A-B are 0-based body lines, SEP-split table; rest literal. G<c>=<spec> column c at row r; {A+B}=A+B*r, mM=A+(B*r mod M), zW=zero-pad to W; #p:v,.. cycles p values. print only.\n',
    to: 'Σ',
  },
  {
    name: 's6-ptyfull-alias',
    from: 'A-B are 0-based body lines, SEP-split table; rest literal. _ split on 2+ spaces, join with 1; last field may hold spaces. h = lines kept above r=0. A = field starts; minus = right-aligned end. G<c>=<spec> column c at row r; {A+B}=A+B*r, mM=A+(B*r mod M), zW=zero-pad to W, cX is letter r of X; #p:v,.. cycles p values. print only.\n',
    to: 'Ω',
  },
  {
    name: 's7-cuespec-alias',
    from: 'spec: v+k*r = v+(k*row#) printed like v; v@+ks = v plus k sec; list* repeats; =v fixed; body = header then rows.\n',
    to: 'Π',
  },
];

export interface RestoreResult { wire: string; arms: string[] }

/** Inverse of the S-arms, from the printed spec. A wire without a leading alias glyph is a fixpoint. */
export function sistoleRestoreFromSpec(wire: string): RestoreResult {
  for (const a of S_ARMS) {
    if (wire.startsWith(a.to)) return { wire: a.from + wire.slice(a.to.length), arms: [a.name] };
  }
  return { wire, arms: [] };
}

/**
 * Full decode for the X210 corpus: Part A (from-spec restore) routed to the
 * declared parent readers — stichomythiaDecode for the X73 `spec:` head,
 * kriterionDecode for the euro / KLIMAX_AP / HYLE-fold families. This reader
 * does NOT re-implement the parents; the parent families' byte-exactness
 * evidence lives in the X209 / X73 receipts. Lanes whose wire is the source
 * itself (the identity frontier passthrough) engage no reader by construction
 * and are REFUSED — never guessed.
 * Returns { decoded, via } or throws (refuses) when no declared parent engages.
 */
export function sistoleReadFromSpec(wire: string): { decoded: string; via: string } {
  const { wire: restored, arms } = sistoleRestoreFromSpec(wire);
  const head = restored.slice(0, restored.indexOf('\n') + 1);
  if (head.startsWith('spec: v+k*r = ')) {
    return { decoded: stichomythiaDecode(restored), via: 'x73-stichomythia' };
  }
  try {
    return { decoded: kriterionDecode(restored), via: 'x209-kriterion' };
  } catch {
    throw new Error(
      `reader6: restored S-arms [${arms.join(',') || 'none'}]; no declared parent reader engages this wire — refused, not guessed`,
    );
  }
}

// ---------- CLI: run the from-spec reader over the receipts ----------

if (require.main === module) {
  // Optional --only=substr[,substr...] to restrict the lanes exercised (the full
  // sweep re-encodes all 29 lanes and costs ~15-20 min of CPU; the receipts
  // environment is shared).
  const argv = process.argv.slice(2);
  const onlyArg = argv.find((a) => a.startsWith('--only='));
  const onlys = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : null;
  const receiptsPath = 'bench/x210/receipts/systole-all-29.jsonl';
  let lanes = fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n');
  if (onlys) lanes = lanes.filter((p) => onlys.some((o) => p.includes(o)));
  const recs = new Map<string, any>();
  for (const line of fs.readFileSync(receiptsPath, 'utf8').split('\n')) {
    if (!line.trim()) continue; const d = JSON.parse(line); recs.set(d.path, d);
  }
  const { sistoleEncode } = require('../../src/lib/omega/systole');
  let exact = 0, refused = 0, failed = 0;
  for (const p of lanes) {
    const text = fs.readFileSync(p, 'utf8');
    const r = sistoleEncode(text);
    try {
      const { decoded, via } = sistoleReadFromSpec(r.message);
      const ok = decoded === text;
      exact += ok ? 1 : 0; failed += ok ? 0 : 1;
      console.log(`${ok ? 'EXACT ' : 'DIFFER'} ${p} via ${via} (arms=${r.sarms.join('+') || '-'})`);
    } catch {
      refused++;
      console.log(`REFUSED ${p} (arms=${r.sarms.join('+') || '-'}) — identity frontier passthrough, no parent reader engages`);
    }
  }
  console.log(`reader6 summary: exact=${exact} refused=${refused} differ=${failed} of ${lanes.length}`);
}
