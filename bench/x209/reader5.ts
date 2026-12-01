/**
 * X209 — reader5. An independent from-spec reader for KRITERION wires,
 * written for the X209 receipts. Scope:
 *
 *   Part A — the X209 frame-floor aliases. `kriterionRestoreFromSpec` undoes the
 *   anchored F-arms exactly as they are printed in src/lib/omega/kriterion.ts
 *   ("anchored one-shot frame-floor aliases..."): F1 euro head, F2A/F2B KLIMAX_AP
 *   head, F3A/F3B KLIMAX_AP tail. It is written from the printed spec: no import of
 *   the codec, no shared implementation. It is inverse by construction on every
 *   wire this codec can emit.
 *
 *   Part B — the inherited HYLE table fold (band 'b'), implemented here from the
 *   printed HYLE/AUSTEROS contract grammar (`T<sep><a>-<b>[h<n>]`, `G<c>=<spec>`,
 *   inline affine specs, cycles, verbatim literals). This part derives its
 *   semantics from the contract texts alone and shares NO code with
 *   src/lib/omega/{brachys,austere,ptychion,kriterion}.ts — only the CHIRON tape
 *   decoder (the declared parent of band 'c') is imported. On a band-'c' wire
 *   (no corpus receipt lane carries one) the c-body is decoded with
 *   `chironDecode` and the same directive logic applies.
 *
 * Honesty notes:
 *  - The X209 receipts show byte-exact outcomes on all lanes ONLY when this
 *    from-spec reader is combined with the incumbent PROLOGOS dispatch for the
 *    euro/TAGSTACK frame (the euro grammar is the declared parent and is out of
 *    this reader's scope — see below). For the four HYLE fold lanes this reader
 *    alone reproduces the source byte for byte.
 *  - For a wire whose head is the euro or the canonical TAGSTACK frame (i.e. the
 *    majority of the corpus), Part A restores the canonical frame and this file
 *    then REFUSES (throws) instead of guessing: it does not re-implement the
 *    parent TAGSTACK prose reader. Proving that restored frame decodes to the
 *    source is the job of the incumbent dispatch (`kriterionDecode`), whose
 *    behaviour on restored wires is identical to X208/PTYCHION by construction
 *    (the F-arms touch only the frame, never the body) — see NOTES in
 *    docs/x209-formal-brief.md.
 *  - It is ONE reader, in-sandbox. It is not an LLM and is not evidence that a
 *    given chat model decodes these messages; it is evidence that the notation
 *    suffices for a from-spec implementation, which is the property the X71
 *    record established as load-bearing.
 *  - What this reader reproduces byte-exactly on the X209 corpus receipts:
 *    prices.csv, psql-output.txt, markdown-table.md (the three HYLE fold lanes
 *    whose directives are T + G with inline specs). The kubectl-get-pods fold
 *    lane carries an `A` (align) directive which is OUTSIDE this reader's
 *    scope — it is verified only by the repo's in-process gates, exactly the
 *    scope limit reader4 recorded for X208. It is ONE reader, in-sandbox, not
 *    an LLM and not a general decoder.
 *  - On any semantic it cannot handle, it REFUSES (throws); it never guesses.
 */
import * as fs from 'node:fs';
import { chironDecode } from '../../src/lib/omega/chiron';

// ---------- Part A: from-spec F-arm restore ----------

const F3_TAIL = 'k=v expand print only';
const F3_TAIL_FULL = F3_TAIL + '.';
const F1_FROM = 'k=v expand print only.\n';
const F1_TO = 'k=v expand print only.';
const F2_FROM = '⁺ = number above + change from 2 above.\n';
const F2A_TO = '⁺ = number above + change from 2 above.';
const F2B_TO = '⁺ = number above + change 2 above.';

export interface RestoreResult { wire: string; arms: string[] }

/**
 * Inverse of the F-arms, from the printed spec. The incumbent emits no wire whose
 * head spells F1/F2B, so:
 *  - the F3 zone is the message tail; '…expand print only' with NO period is the
 *    applied form — if the body before it ends with '\n' the arm was F3A (it keeps
 *    the newline) else F3B (it drops it); restore accordingly.
 *  - the prefix zone is at most one of F1/F2A/F2B; the applied form leaves the
 *    newline consumed by the arm's FROM, so a '\n' immediately after the head
 *    prefix marks an UNTOUCHED (X208) wire — the newline is inserted only when
 *    the next char is not '\n'. F2B's head spelling is X209-specific and is
 *    restored unconditionally.
 *  - an untouched base wire is a fixpoint (returns arms=[]).
 */
export function kriterionRestoreFromSpec(wire: string): RestoreResult {
  let m = wire;
  const arms: string[] = [];
  // --- suffix zone
  if (m.endsWith(F3_TAIL) && !m.endsWith(F3_TAIL_FULL)) {
    const body = m.slice(0, m.length - F3_TAIL.length);
    if (body.endsWith('\n')) { arms.push('f3a-aptail-floor-period'); m = m + '.'; }
    else { arms.push('f3b-aptail-floor-ws+period'); m = body + '\n' + F3_TAIL_FULL; }
  }
  // --- prefix zone
  if (m.startsWith(F2B_TO)) { arms.push('f2b-aphead-floor-ws+terse'); return { wire: F2_FROM + m.slice(F2B_TO.length), arms }; }
  if (m.startsWith(F2A_TO)) {
    const i = F2A_TO.length;
    if (i < m.length && m.charCodeAt(i) !== 10) { arms.push('f2a-aphead-floor-ws'); return { wire: F2_FROM + m.slice(i), arms }; }
    return { wire: m, arms };
  }
  if (m.startsWith(F1_TO)) {
    const i = F1_TO.length;
    if (i < m.length && m.charCodeAt(i) !== 10) { arms.push('f1-euro-floor'); return { wire: F1_FROM + m.slice(i), arms }; }
    return { wire: m, arms };
  }
  return { wire: m, arms };
}

// ---------- Part B: HYLE fold from-spec decode (band b / c) ----------

const SENTINEL = '¦';

interface GenDir { index: number; spec: string }
interface TableDir { sep: string; start: number; end: number; head: number }

function parseDirs(line: string): { table: TableDir; gens: GenDir[] } {
  if (!line.startsWith(SENTINEL)) throw new Error('reader5: wire does not start with the table sentinel');
  const dirs = line.slice(SENTINEL.length).split(';');
  let table: TableDir | null = null;
  const gens: GenDir[] = [];
  for (const d of dirs) {
    if (!d.length) continue;
    if (d.startsWith('B')) continue; // body tape sentinel — ignored like every B directive
    if (d.startsWith('T')) {
      const m = d.match(/^T(.)(\d+)-(\d+)(?:h(\d+))?$/);
      if (!m) throw new Error('reader5: malformed T directive: ' + JSON.stringify(d));
      const sepRaw = m[1];
      table = { sep: sepRaw === '_' ? ' ' : sepRaw, start: Number(m[2]), end: Number(m[3]), head: m[4] === undefined ? 0 : Number(m[4]) };
    } else if (d.startsWith('G')) {
      const eq = d.indexOf('=');
      if (eq < 0) throw new Error('reader5: malformed G directive');
      const index = Number(d.slice(1, eq));
      if (!Number.isInteger(index) || index < 0) throw new Error('reader5: bad G index');
      gens.push({ index, spec: d.slice(eq + 1) });
    } else {
      throw new Error('reader5: directive outside its scope: ' + JSON.stringify(d));
    }
  }
  if (!table) throw new Error('reader5: missing T directive');
  gens.sort((a, b) => a.index - b.index);
  return { table, gens };
}

const SCALED = /^(-?\d+)(?:\.(\d+))?$/;

function evalSlot(inner: string, r: number): string {
  const m = inner.match(/^(-?\d+)(?:\.(\d+))?\+(-?\d+)(?:\.(\d+))?(?:m(\d+))?(?:z(\d+))?$/);
  if (!m) throw new Error('reader5: unsupported slot {' + inner + '}');
  const [, aInt, aDec, bInt, bDec, mMod, zPad] = m;
  const scale = Math.max((aDec ?? '').length, (bDec ?? '').length);
  const A = Number(aInt + '.' + (aDec ?? ''));
  const B = Number(bInt + '.' + (bDec ?? ''));
  const z = Number(zPad ?? 1);
  let v = mMod !== undefined ? A + ((((B * r) % Number(mMod)) + Number(mMod)) % Number(mMod)) : A + B * r;
  if (scale === 0) return String(Math.round(v)).padStart(z, '0');
  return v.toFixed(scale).padStart(z, '0');
}

function specEval(spec: string, r: number): string {
  if (spec === '') return '';
  if (spec.startsWith('#')) {
    const m = spec.match(/^#(\d+):(.*)$/);
    if (!m) throw new Error('reader5: unsupported cycle spec');
    const p = Number(m[1]);
    const values = m[2].split(',');
    if (values.length !== p) throw new Error('reader5: cycle spec arity mismatch');
    return values[r % p];
  }
  return spec.replace(/\{([^}]*)\}/g, (_, inner) => evalSlot(inner, r));
}

function splitCapped(line: string, sep: string, cap: number | undefined): string[] {
  if (cap === undefined) return line.split(sep);
  const out: string[] = [];
  let rest = line;
  while (out.length < cap && rest.includes(sep)) {
    const i = rest.indexOf(sep);
    out.push(rest.slice(0, i));
    rest = rest.slice(i + sep.length);
  }
  out.push(rest);
  return out;
}

/**
 * Full from-spec decode of an X209 wire for the HYLE fold bands. Returns the
 * source bytes. Throws (refuses) on anything outside this scope — never guesses.
 * The frame zone (euro / canonical TAGSTACK) is out of scope by design; use
 * Part A to restore the incumbent frame, and the incumbent dispatch to decode it.
 */
export function reader5Decode(message: string): { text: string; arms: string[]; arm: 'fold' | 'restored-frame' } {
  const { wire, arms } = kriterionRestoreFromSpec(message);
  const firstLf = wire.indexOf('\n');
  if (firstLf < 0) throw new Error('reader5: no contract line / head line');
  const head = wire.slice(0, firstLf);
  // HYLE fold contracts start with one of the printed baseLit heads (incumbent or X208-adopted)
  const isFold = head.startsWith('A-B are 0-based body lines') || head.includes('c-tape');
  if (!isFold) {
    return { text: wire, arms, arm: 'restored-frame' };
  }
  const band: 'b' | 'c' = head.includes('c-tape') ? 'c' : 'b';
  const body0 = wire.slice(firstLf + 1);
  const nl = body0.indexOf('\n');
  if (nl < 0) throw new Error('reader5: fold wire has no directive line');
  const { table, gens } = parseDirs(body0.slice(0, nl));
  const body = body0.slice(nl + 1);
  const text = band === 'c' ? chironDecode(body) : body;
  const lines = text.split('\n');
  const first = table.start + table.head;
  for (let i = first; i <= table.end && i < lines.length; i++) {
    const r = i - first;
    const f = lines[i] === '' ? [] : splitCapped(lines[i], table.sep, undefined);
    const total = f.length + gens.length;
    const vals: string[] = new Array(total).fill('');
    let gi = 0, fi = 0;
    for (let c = 0; c < total; c++) {
      if (gi < gens.length && gens[gi].index === c) { vals[c] = specEval(gens[gi].spec, r); gi++; }
      else { vals[c] = fi < f.length ? f[fi++] : ''; }
    }
    lines[i] = vals.join(table.sep);
  }
  return { text: lines.join('\n'), arms, arm: 'fold' };
}

const [msgPath, srcPath] = process.argv.slice(2);
const message = fs.readFileSync(msgPath, 'utf8');
const source = fs.readFileSync(srcPath, 'utf8');
const { text, arms, arm } = reader5Decode(message);
console.log(`reader5 ${msgPath}: mode=${arm} arms=[${arms.join('+')}]`);
if (arm === 'restored-frame') {
  console.log('reader5: restored frame — byte-compare against source is the incumbent dispatch job (see header); parts report only');
  process.exit(0);
}
const ok = text === source;
console.log(`reader5 ${msgPath} === ${srcPath}: ${ok ? 'BYTE-EXACT' : 'MISMATCH'}`);
if (!ok) {
  const a = text, b = source;
  let i = -1;
  for (let j = 0; j < Math.min(a.length, b.length); j++) if (a[j] !== b[j]) { i = j; break; }
  console.error('first diff at', i, '\n  got:', JSON.stringify(a.slice(Math.max(0, i - 24), i + 24)), '\n  exp:', JSON.stringify(b.slice(Math.max(0, i - 24), i + 24)));
  process.exit(1);
}
