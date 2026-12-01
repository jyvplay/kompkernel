/**
 * X208 — reader4. An independent from-spec reader for PTYCHION/AUSTEROS-contract
 * messages, implemented for the X208 receipts. Scope: bands 'b' and 'c' with the
 * `T<sep>a-b[hN]`, `G<c>=<spec>` and `A<n,...>` directives, the behaviours the
 * X208 receipt lanes exercise (verbatim head lines, affine arithmetic specs with
 * optional mod and zero-pad, cycle specs, literal specs). It shares NO code with
 * the repository's HYLE/BRACHYS implementation; the only import is the CHIRON
 * tape decoder, which is the declared parent of the 'c' band.
 *
 * Honesty notes:
 *  - The message semantics were pinned by reading the printed contract texts and
 *    inspecting the three receipt messages; the incumbent reader's structure was
 *    not transplanted here — this file implements the same semantics from the
 *    specification, and the three lanes are its unit tests.
 *  - It is ONE reader, in-sandbox. It is not an LLM and is not evidence that a
 *    given chat model decodes these messages; it *is* evidence that the notation
 *    suffices for a from-spec implementation, which is the property the X71
 *    record established as load-bearing.
 *  - On any semantic it cannot handle, it REFUSES (throws); it never guesses.
 */
import * as fs from 'node:fs';
import { chironDecode } from '../../src/lib/omega/chiron';

const SENTINEL = '¦';

interface GenDir { index: number; spec: string }
interface TableDir { sep: string; start: number; end: number; head: number; runs: boolean }

function parseDirs(line: string): { table: TableDir; gens: GenDir[]; align: number[] } {
  if (!line.startsWith(SENTINEL)) throw new Error('reader4: wire does not start with the table sentinel');
  const dirs = line.slice(SENTINEL.length).split(';');
  let table: TableDir | null = null;
  const gens: GenDir[] = [];
  let align: number[] = [];
  for (const d of dirs) {
    if (!d.length) continue;
    if (d.startsWith('T')) {
      const m = d.match(/^T(.)(\d+)-(\d+)(?:h(\d+))?$/);
      if (!m) throw new Error('reader4: malformed T directive: ' + JSON.stringify(d));
      const sepRaw = m[1];
      table = { sep: sepRaw === '_' ? ' ' : sepRaw, start: Number(m[2]), end: Number(m[3]), head: m[4] === undefined ? 0 : Number(m[4]), runs: sepRaw === '_' };
      if (table.runs) throw new Error('reader4: runs-mode T directive is outside its scope');
    } else if (d.startsWith('G')) {
      const eq = d.indexOf('=');
      if (eq < 0) throw new Error('reader4: malformed G directive');
      const index = Number(d.slice(1, eq));
      if (!Number.isInteger(index) || index < 0) throw new Error('reader4: bad G index');
      gens.push({ index, spec: d.slice(eq + 1) });
    } else if (d.startsWith('A')) {
      align = d.slice(1).split(',').map(Number);
      if (align.some((x) => !Number.isFinite(x))) throw new Error('reader4: bad A directive');
      throw new Error('reader4: A directive is outside its receipt scope (no receipt lane carries one)');
    } else {
      throw new Error('reader4: unsupported directive ' + JSON.stringify(d));
    }
  }
  if (!table) throw new Error('reader4: missing T directive');
  gens.sort((a, b) => a.index - b.index);
  return { table, gens, align };
}

const SCALED = /^(-?\d+)(?:\.(\d+))?$/;

/** Evaluate an affine spec slot like {A+B} or {A+BmSz}. Output decimals = max decimals written. */
function evalSlot(inner: string, r: number): string {
  const m = inner.match(/^(-?\d+)(?:\.(\d+))?\+(-?\d+)(?:\.(\d+))?(?:m(\d+))?(?:z(\d+))?$/);
  if (!m) throw new Error('reader4: unsupported slot {' + inner + '}');
  const [, aInt, aDec, bInt, bDec, mMod, zPad] = m;
  const scale = Math.max((aDec ?? '').length, (bDec ?? '').length);
  const A = Number(aInt + '.' + (aDec ?? ''));
  const B = Number(bInt + '.' + (bDec ?? ''));
  const z = Number(zPad ?? 1);
  // The printed contract is the source of truth: mM means A + (B*r mod M).
  let v = mMod !== undefined ? A + ((((B * r) % Number(mMod)) + Number(mMod)) % Number(mMod)) : A + B * r;
  if (scale === 0) return String(Math.round(v)).padStart(z, '0');
  return v.toFixed(scale).padStart(z, '0');
}

function specEval(spec: string, r: number): string {
  if (spec === '') return '';
  if (spec.startsWith('#')) {
    const m = spec.match(/^#(\d+):(.*)$/);
    if (!m) throw new Error('reader4: unsupported cycle spec');
    const p = Number(m[1]);
    const values = m[2].split(',');
    if (values.length !== p) throw new Error('reader4: cycle spec arity mismatch');
    return values[r % p];
  }
  return spec.replace(/\{([^}]*)\}/g, (_, inner) => evalSlot(inner, r));
}

/** Split a line by sep with a cap: at most `cap+1` fields, the rest stays in the last field. */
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

export function reader4Decode(message: string): string {
  const firstLf = message.indexOf('\n');
  if (firstLf < 0) throw new Error('reader4: no contract line');
  const contract = message.slice(0, firstLf);
  let band: 'b' | 'c';
  if (contract.startsWith('A-B are 0-based body lines')) band = 'b';
  else if (contract.includes('c-tape')) band = 'c';
  else throw new Error('reader4: unrecognised contract band prefix');

  const wire = message.slice(firstLf + 1);
  const nl = wire.indexOf('\n');
  if (nl < 0) throw new Error('reader4: wire has no directive line');
  const { table, gens } = parseDirs(wire.slice(0, nl));
  const body = wire.slice(nl + 1);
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
  return lines.join('\n');
}

const [msgPath, srcPath] = process.argv.slice(2);
const message = fs.readFileSync(msgPath, 'utf8');
const source = fs.readFileSync(srcPath, 'utf8');
const out = reader4Decode(message);
const ok = out === source;
console.log(`reader4 ${msgPath} === ${srcPath}: ${ok ? 'BYTE-EXACT' : 'MISMATCH'}`);
if (!ok) {
  const a = out, b = source;
  let i = -1;
  for (let j = 0; j < Math.min(a.length, b.length); j++) if (a[j] !== b[j]) { i = j; break; }
  console.error('first diff at', i, '\n  got:', JSON.stringify(a.slice(Math.max(0, i - 24), i + 24)), '\n  exp:', JSON.stringify(b.slice(Math.max(0, i - 24), i + 24)));
  process.exit(1);
}
