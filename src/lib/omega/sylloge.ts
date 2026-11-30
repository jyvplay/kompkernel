/**
 * SYLLOGE — every line is either verbatim, or a row printed by programs.
 * =============================================================================
 * συλλογή — a gathering. STICHOMYTHIA taught this stack that a column can be a
 * PROGRAM instead of data. STICHOMYTHIA also drew a hard line: ONE delimiter,
 * ONE column count, EVERY line — including `+----+` borders and `|---|` rows —
 * had to split uniformly or the whole file was refused. Real pipe tables
 * violate exactly that, so STICHOMYTHIA refuses psql-output, markdown-table
 * and every bordered table.
 *
 * SYLLOGE removes the uniform-line precondition. A file is a sequence of
 * lines; each line is classified INDEPENDENTLY as
 *   · VERBATIM — kept byte-for-byte (the header, border rows `+---+`,
 *     markdown `|---|`, comment lines, blank lines); the exception lines are
 *     shipped verbatim after the spec line, in the order their 0-based row
 *     indexes appear in the `exc` list — `=B` stands in for an exception line
 *     whose bytes are the padded border, reconstructed from `w`.
 *   · ROW — split by one declared separator into K cells, each cell printed by
 *     a per-column PROGRAM (the STICHOMYTHIA model family, plus a
 *     shared-prefix literal for id-like columns) or stored as a literal list.
 *
 * The exception line is a first-class citizen of the wire instead of a refusal
 * condition — that is the mechanism.
 *
 * PADDED CELLS
 * ------------
 * Pipe tables pad cell content to a column width. SYLLOGE measures the content
 * width W per column over the modeled rows and reconstructs each cell as
 * `<sp> content.padEnd(W) <sp>` — the exact `| 10 | user_0000    |` shape.
 * Unpadded separators (`,` `\t` `;`) reconstruct by plain join. Reconstruction
 * is never trusted on faith: the complete message is decoded in-process and
 * compared to the source; any mismatch returns the source (fail-closed).
 *
 * WIRE
 * -----------------------------------------------------------------------------
 *   <KEY — one line, measured>
 *   G<R> sep "<sep>" [w <w0,...,wK-1>] pad 0|1|2 exc <i,j,...>
 *   <specs joined by " ; ">
 *   <exception lines, in the order of the exc list, verbatim; `=B` for a border>
 *
 *   A spec is one of
 *     =v                 the constant v
 *     <pre>a+k*r<post>   affix pre/post, `a + k*r` printed like `a` (zero pad);
 *                        `~r` instead of `r` counts from the last modeled row
 *     <base>@+ks         a time (clock HH:MM:SS or ISO) + k seconds per row
 *     v0|v1|...|vk*      the cycle v0..vk, repeated in row order
 *     ^[P]s0|s1|...|sk   shared prefix P + one suffix per row
 *     s0|s1|...|sk       the literal list, one per row
 *
 *   r counts modeled rows only (0-based). `pad`: 0 = cells joined by sep;
 *   1 = `| ` + cell.padEnd(w) + ` |` joined by `|` (borders rebuilt from `w`);
 *   2 = `| ` + cell + ` |` single-spaced. Exception indexes are 0-based over
 *   all lines of the file. Everything is reproduced exactly.
 *
 * NEW vs PRIOR ART
 * ----------------
 *   · STICHOMYTHIA (this repo): column programs, but a uniform-delimiter
 *     precondition, no exception lines, no pad reconstruction, no prefix model.
 *   · ClickHouse ALP / Gorilla / Virtual/K: payload formats with out-of-band
 *     schema, not self-describing in-prompt wires.
 *   · New here: (1) per-line verbatim exceptions, so structural rows never
 *     veto a file; (2) padded-cell reconstruction via measured per-column
 *     widths, verified byte-exact in-process; (3) shared-prefix literal model,
 *     chosen over plain literal by measured spec token cost.
 *
 * NOT CLAIMED
 * -----------
 * No universal win. Irregular tables fall back to literal lists and lose; the
 * message is then never returned (identity ships instead). Wins are claimed
 * only where measured: uniform-delimiter tables with programmatic or
 * prefix-shared columns — psql borders, markdown tables, TSV metric streams.
 * =============================================================================
 */

import { countTokens, type EncodingName } from './bpe';

export interface SyllogeResult {
  message: string;
  decoded: string;
  messageTokens: number;
  exact: boolean;
  applied: boolean;
  rows: number;
  cols: number;
  models: string[];
  contractTokens: number;
  ms: number;
  notes: string;
}

/** The key. Shipped verbatim in every applied message. */
/** The key. Shipped verbatim in every applied message. Every notation token is
 *  defined in one clause; `r` is the 0-based index over the modeled (non-exception)
 *  rows, counting only rows that are not listed in `exc`, top to bottom. */
export const SYLLOGE_KEY =
  'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=list per row; ^[P]x=P+x per row; =B=border; exc i=verbatim line i, 0-based; w=widths; pad 0=sep, 1=| c | pad w, 2=| c |.';

// ---------------------------------------------------------------------------
// 0. COLUMN MODELS
// ---------------------------------------------------------------------------
type NumFmt = { units: number; dec: number; width: number };
type Model =
  | { kind: 'const'; v: string }
  | { kind: 'affine'; pre: string; base: NumFmt; step: NumFmt; post: string; rev?: boolean }
  | { kind: 'time'; base: string; step: number }
  | { kind: 'cycle'; list: string[] }
  | { kind: 'plex'; pre: string; list: string[] }
  | { kind: 'literal'; list: string[] };

const CLOCK = /^(\d{1,2}):(\d{2}):(\d{2})$/;
const ISO_FULL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z?)$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function clockToSec(v: string): number | null {
  const m = CLOCK.exec(v);
  if (!m) return null;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}
function secToClock(s: number): string {
  const h = Math.floor(s / 3600);
  const m2 = Math.floor((s - h * 3600) / 60);
  const s2 = s - h * 3600 - m2 * 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(h)}:${p(m2)}:${p(s2)}`;
}
function timeParse(v: string): number | null {
  const c = clockToSec(v);
  if (c !== null) return c;
  let m = ISO_FULL.exec(v);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) / 1000;
  m = ISO_DATE.exec(v);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 1000;
  return null;
}
function timeRender(base: string, secs: number): string {
  if (CLOCK.test(base)) return secToClock(secs);
  const d = new Date(secs * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  const day = `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
  if (ISO_DATE.test(base)) return day;
  const tail = base.endsWith('Z') ? 'Z' : '';
  return `${day}T${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}${tail}`;
}
function numParse(tok: string): NumFmt | null {
  if (!/^-?\d+(\.\d+)?$/.test(tok)) return null;
  const dot = tok.indexOf('.');
  const dec = dot < 0 ? 0 : tok.length - dot - 1;
  const neg = tok.startsWith('-');
  const digits = neg ? tok.slice(1) : tok;
  const dotD = digits.indexOf('.');
  const intDigits = (dotD < 0 ? digits : digits.slice(0, dotD)).length;
  const units = Math.round(Number(tok) * Math.pow(10, dec));
  return { units, dec, width: intDigits };
}
function numRender(f: NumFmt, units: number): string {
  const neg = units < 0;
  const a = Math.abs(units);
  let out: string;
  if (f.dec === 0) out = String(a).padStart(f.width, '0');
  else out = `${String(Math.floor(a / Math.pow(10, f.dec))).padStart(f.width, '0')}.${String(a % Math.pow(10, f.dec)).padStart(f.dec, '0')}`;
  return (neg ? '-' : '') + out;
}
function renderNumDigits(f: NumFmt): string { return numRender(f, f.units); }
function affixSplit(v: string): { pre: string; num: NumFmt; post: string } | null {
  const m = /^(.*?)(-?\d+(?:\.\d+)?)([^\d]*)$/s.exec(v);
  if (!m) return null;
  const num = numParse(m[2]);
  if (!num) return null;
  return { pre: m[1], num, post: m[3] };
}

function render(m: Model, r: number): string {
  switch (m.kind) {
    case 'const': return m.v;
    case 'affine': return m.pre + numRender(m.base, m.base.units + m.step.units * r) + m.post;
    case 'time': return timeRender(m.base, timeParse(m.base)! + m.step * r);
    case 'cycle': return m.list[r % m.list.length];
    case 'plex': return m.pre + (m.list[r] ?? '');
    case 'literal': return m.list[r] ?? '';
  }
}

function fitColumn(values: string[]): Model {
  const n = values.length;
  if (n === 0) return { kind: 'const', v: '' };
  if (values.every(v => v === values[0])) return { kind: 'const', v: values[0] };

  const secs = values.map(timeParse);
  if (secs.every(s => s !== null)) {
    const step = (secs[1] as number) - (secs[0] as number);
    if (secs.every((s, i) => s === (secs[0] as number) + step * i) && timeRender(values[0], secs[0] as number) === values[0]) {
      return { kind: 'time', base: values[0], step };
    }
  }

  const parts = values.map(affixSplit);
  const fitAffine = (seq: NonNullable<(typeof parts)[number]>[], rev: boolean): Model | null => {
    const q0 = seq[0]!;
    const sameShape = seq.every(p => p!.pre === q0.pre && p!.post === q0.post && p!.num.dec === q0.num.dec);
    if (!sameShape) return null;
    const step = seq[1] ? seq[1]!.num.units - q0.num.units : 0;
    // render with the base's own printed width; the whole column must then render identically
    const base = { ...q0.num, width: q0.num.width };
    const ok = seq.every((p, i) => numRender(base, base.units + step * i) === renderNumDigits(p!.num)
      && p!.num.units === q0.num.units + step * i);
    if (!ok) return null;
    return { kind: 'affine', pre: q0.pre, base, step: { ...base, units: step }, post: q0.post, rev };
  };
  if (parts.every(p => p !== null)) {
    const p = parts as NonNullable<(typeof parts)[number]>[];
    const fwd = fitAffine(p, false);
    if (fwd) return fwd;
    const rev = fitAffine([...p].reverse(), true);
    if (rev) return rev;
  }

  for (let p = 1; p <= Math.min(8, Math.floor(n / 2)); p++) {
    const list = values.slice(0, p);
    if (values.every((v, i) => v === list[i % p])) return { kind: 'cycle', list };
  }

  // shared-prefix literal over the longest common prefix
  let pre = values[0];
  for (const v of values) {
    let k = 0;
    while (k < pre.length && k < v.length && pre[k] === v[k]) k++;
    pre = pre.slice(0, k);
    if (pre.length === 0) break;
  }
  if (pre.length >= 3 && !pre.includes(']') && values.every(v => v.slice(pre.length).length >= 0)) return { kind: 'plex', pre, list: values.map(v => v.slice(pre.length)) };
  return { kind: 'literal', list: values };
}

function specOf(m: Model): string {
  switch (m.kind) {
    case 'const': return `=${m.v}`;
    case 'affine': {
      const sign = m.step.units >= 0 ? '+' : '-';
      const stepFmt: NumFmt = { ...m.base, units: Math.abs(m.step.units), width: 1 };
      return `${m.pre}${numRender(m.base, m.base.units)}${sign}${numRender(stepFmt, Math.abs(m.step.units))}*${m.rev ? '~r' : 'r'}${m.post}`;
    }
    case 'time': {
      const sign = m.step >= 0 ? '+' : '-';
      return `${m.base}@${sign}${Math.abs(m.step)}s`;
    }
    case 'cycle': return `${m.list.join('|')}*`;
    case 'plex': return `^[${m.pre}]${m.list.join('|')}`;
    case 'literal': return m.list.join('|');
  }
}

/** choose between plex and literal by printed spec token cost */
function tighten(m: Model, enc: EncodingName): Model {
  if (m.kind !== 'plex') return m;
  const asLiteral: Model = { kind: 'literal', list: m.list.map(s => m.pre + s) };
  return countTokens(specOf(asLiteral), enc) <= countTokens(specOf(m), enc) ? asLiteral : m;
}

function parseSpec(s: string): Model {
  if (s.startsWith('=')) return { kind: 'const', v: s.slice(1) };
  if (s.startsWith('^[')) {
    const cut = s.indexOf(']');
    if (cut < 0) return { kind: 'literal', list: [s] };
    return { kind: 'plex', pre: s.slice(2, cut), list: s.slice(cut + 1).split('|') };
  }
  const tm = /^(.*?)@([+-])(\d+)s$/.exec(s);
  if (tm && timeParse(tm[1]) !== null) {
    return { kind: 'time', base: tm[1], step: (tm[2] === '-' ? -1 : 1) * Number(tm[3]) };
  }
  const am = /^(.*?)(-?\d+(?:\.\d+)?)([+-])(\d+(?:\.\d+)?)\*(~r|r)([^\d]*)$/s.exec(s);
  if (am) {
    const base = numParse(am[2]);
    const step = numParse(am[4]);
    if (base && step) {
      const stepUnits = (am[3] === '-' ? -1 : 1) * Math.round(step.units * Math.pow(10, base.dec - step.dec));
      return { kind: 'affine', pre: am[1], base, step: { ...base, units: stepUnits }, post: am[6], rev: am[5] === '~r' };
    }
  }
  if (s.endsWith('*')) return { kind: 'cycle', list: s.slice(0, -1).split('|') };
  return { kind: 'literal', list: s.split('|') };
}

/** The border line of a padded pipe table, rebuilt from column widths:
 *  '+' + '-'*(W+2) joined by '+' + '+'. Equality is checked at encode time —
 *  a stored '=B' never guesses. */
function borderFor(W: number[]): string {
  return '+' + W.map(w => '-'.repeat(w + 2)).join('+') + '+';
}

// ---------------------------------------------------------------------------
// 1. DISCOVERY
// ---------------------------------------------------------------------------
const CANDIDATE_SEPS = ['|', '\t', ',', ';'];

interface Disco {
  sep: string;
  pad: 0 | 1 | 2;      // 0 = raw join, 1 = ' '+padEnd(W)+' ', 2 = ' '+cell+' '
  lines: string[][];   // per line, content cells (trimmed when pad>0)
  keep: boolean[];     // true = modeled row
  W: number[];
}

function discover(text: string): Disco | null {
  const tail = text.endsWith('\n') ? '\n' : '';
  // Speed: probe the separator on a bounded prefix first, then commit to one
  // full split for the winner. Fidelity is untouched — the complete message is
  // still decoded and compared against the whole source before anything ships.
  const PROBE = 400;
  const probeText = text.length > 32768 ? (tail ? text.slice(0, -1) : text).split('\n').slice(0, PROBE).join('\n') : text;
  const probeRaw = (tail && probeText.endsWith('\n') ? probeText.slice(0, -1) : probeText).split('\n');
  const pick = (lines: string[]): string | null => {
    for (const sep of CANDIDATE_SEPS) {
      const counts = new Map<number, number>();
      for (const l of lines) { const k = l.split(sep).length; counts.set(k, (counts.get(k) ?? 0) + 1); }
      let best = 0;
      for (const [k, v] of counts) if (k >= 2 && v > best) best = v;
      if (best >= 4 && (sep !== '|' || lines.some(l => l.includes('|')))) return sep;
    }
    return null;
  };
  const chosen = pick(probeRaw);
  if (!chosen) return null;
  const raw = (tail ? text.slice(0, -1) : text).split('\n');
  const structural = (cells: string[]): boolean =>
    cells.some(c => c.trim().length > 0) && cells.every(c => /^[-:=+ ]*$/.test(c.trim()));
  for (const sep of [chosen]) {
    const splits = raw.map(l => l.split(sep));
    const freq = new Map<number, number>();
    for (const cs of splits) freq.set(cs.length, (freq.get(cs.length) ?? 0) + 1);
    let K = 0, best = 0;
    for (const [k, v] of freq) if (k >= 2 && v > best) { K = k; best = v; }
    if (best < 4) continue;

    // pass 1: padded-cell detection over candidate rows only
    let pad: 0 | 1 | 2 = 0;
    let alignW: number[] | null = null;
    if (sep === '|') {
      const cand = splits.filter(cs => cs.length === K);
      const edgesOk = cand.every(cs => cs[0] === '' && cs[cs.length - 1] === '');
      if (edgesOk) {
        const inners = cand.map(cs => cs.slice(1, -1));
        const data = inners.filter(cs => !structural(cs));
        const cells = data.flat().filter(c => c.trim().length > 0);
        const single = cells.length > 0 && cells.every(c =>
          c.startsWith(' ') && c.endsWith(' ') && c.trim().length > 0 && c === ' ' + c.trim() + ' ');
        if (single) pad = 2;
        else if (cells.every(c => c.startsWith(' ') && c.endsWith(' '))) {
          const Kc = K - 2;
          const cellLen = Array.from({ length: Kc }, () => -1);
          let uniform = true;
          for (const cs of data) {
            for (let c = 0; c < Kc; c++) {
              if (cellLen[c] === -1) cellLen[c] = cs[c].length;
              else if (cellLen[c] !== cs[c].length) uniform = false;
            }
          }
          if (uniform) {
            const W = cellLen.map(l => l - 2);
            const align = data.every(cs => cs.every((c, i) => c === ' ' + c.trim().padEnd(W[i]) + ' '));
            if (align) { pad = 1; alignW = W; }
          }
        }
      }
    }

    // pass 2: build per-line cells + keep mask
    const lines: string[][] = [];
    const keep: boolean[] = [];
    for (const cs of splits) {
      if (cs.length !== K) { lines.push([]); keep.push(false); continue; }
      let cells = cs;
      if (pad) {
        if (cs[0] !== '' || cs[cs.length - 1] !== '') { lines.push([]); keep.push(false); continue; }
        cells = cs.slice(1, -1).map(c => c.trim());
      }
      if (structural(cells)) { lines.push(cells); keep.push(false); continue; }
      lines.push(cells); keep.push(true);
    }
    // first modeled row is the header -> stored verbatim
    const first = keep.findIndex(k => k);
    if (first >= 0) keep[first] = false;
    if (keep.filter(k => k).length < 3) continue;

    const Kc = pad ? K - 2 : K;
    let W: number[] = [];
    if (pad === 1 && alignW) {
      W = alignW;
    } else {
      for (let c = 0; c < Kc; c++) W[c] = Math.max(0, ...lines.map((cs, i) => (keep[i] ? cs[c]!.length : 0)));
    }
    return { sep, pad, lines, keep, W };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 2. ENCODE
// ---------------------------------------------------------------------------
export function syllogeEncode(text: string, enc: EncodingName = 'o200k_base', keyOverride?: string): SyllogeResult {
  const KEY = keyOverride ?? SYLLOGE_KEY;
  const t0 = Date.now();
  const identity = (notes: string): SyllogeResult => ({
    message: text, decoded: text, messageTokens: countTokens(text, enc), exact: true,
    applied: false, rows: 0, cols: 0, models: [], contractTokens: 0,
    ms: Date.now() - t0, notes,
  });

  const tail = text.endsWith('\n') ? '\n' : '';
  const origLines = (tail ? text.slice(0, -1) : text).split('\n');
  const R = origLines.length;

  const disco = discover(text);
  if (!disco) return identity('no delimiter-able table (need >=3 modeled rows)');
  const { sep, pad, lines, keep, W } = disco;
  // cell-safety: cells containing the wire's own metacharacters cannot ride a spec
  const meta = (v: string) => v.includes('|') || v.includes(' ; ') || v.includes(',') && sep === ',';
  for (const cs of lines) for (const c of cs) if (meta(c)) return identity('cell contains wire metacharacter');
  for (const l of origLines) if (/^E\d+\s/.test(l)) return identity('verbatim line collides with E<row> marker');
  const rowIdx = keep.map((k, i) => (k ? i : -1)).filter(i => i >= 0);
  const K = W.length;

  const models: Model[] = [];
  for (let c = 0; c < K; c++) {
    const vals = rowIdx.map(i => lines[i]![c]!);
    models.push(tighten(fitColumn(vals), enc));
  }
  const specs = models.map(specOf);
  const excIdx = origLines.map((_, i) => i).filter(i => !keep[i]);

  const wField = pad === 0 ? '' : ` w ${W.join(',')}`;
  const msg =
    `${KEY}\n` +
    `G${R} sep "${sep}"${wField} pad ${pad} exc ${excIdx.join(',')}\n` +
    `${specs.join(' ; ')}\n` +
    excIdx.map(i => {
      if (pad === 1 && borderFor(W) === origLines[i]) return '=B';
      return origLines[i];
    }).join('\n') +
    (excIdx.length ? '\n' : '');

  const decoded = tryDecode(msg);
  if (decoded !== text) {
    if (typeof process !== 'undefined' && process.env?.SYLLOGE_DEBUG === '1') {
      const a = decoded ?? '';
      let i = 0; while (i < Math.min(a.length, text.length) && a[i] === text[i]) i++;
      console.error('SYLLOGE-DEBUG first diff at', i, JSON.stringify(text.slice(Math.max(0,i-60), i+60)), 'VS', JSON.stringify(a.slice(Math.max(0,i-60), i+60)));
      console.error('MESSAGE>>>\n' + msg);
    }
    return identity('decode mismatch — refused');
  }
  const messageTokens = countTokens(msg, enc);
  if (messageTokens >= countTokens(text, enc)) return identity('no gain over identity — refused');

  return {
    message: msg, decoded, messageTokens, exact: true, applied: true,
    rows: rowIdx.length, cols: K, models: specs,
    contractTokens: countTokens(KEY, enc), ms: Date.now() - t0,
    notes: `G${R} sep=${JSON.stringify(sep)} pad=${pad} modeled=${rowIdx.length} exc=${excIdx.length} cols=${K}`,
  };
}

// ---------------------------------------------------------------------------
// 3. DECODE
// ---------------------------------------------------------------------------
export function syllogeDecode(message: string): string {
  const out = tryDecode(message);
  if (out === null) throw new Error('SYLLOGE: message does not parse');
  return out;
}

export function syllogeTryDecode(message: string): string | null { return tryDecode(message); }
function tryDecode(message: string): string | null {
  try {
    const tail = message.endsWith('\n') ? '\n' : '';
    const bodyText = tail ? message.slice(0, -1) : message;
    const lines = bodyText.split('\n');
    if (lines.length < 3) return null;
    if (!lines[0].startsWith('spec:')) return null;
    const m = /^G(\d+) sep "([^"]*)"(?: w ([\d,]*))? pad ([012]) exc ([\d,]*)$/.exec(lines[1]);
    if (!m) return null;
    const R = Number(m[1]);
    const sep = m[2];
    const W = m[3] ? m[3].split(',').map(Number) : [];
    const pad = Number(m[4]) as 0 | 1 | 2;
    const excList = m[5] ? m[5].split(',').map(Number) : [];
    const excSet = new Set(excList);
    if (excSet.size !== excList.length) return null;
    const models = lines[2].split(' ; ').map(parseSpec);
    const K = models.length;
    if (pad === 1 && W.length !== K) return null;
    const payload = lines.slice(3);
    if (payload.length !== excList.length) return null;
    const border = pad === 1 ? borderFor(W) : null;
    const exc = new Map<number, string>();
    excList.forEach((row, k) => exc.set(row, payload[k] === '=B' && border !== null ? border : payload[k]));

    const nModeled = R - excList.length;
    const out: string[] = [];
    let ri = 0;
    for (let i = 0; i < R; i++) {
      const e = exc.get(i);
      if (e !== undefined) { out.push(e); continue; }
      const rr = nModeled - 1 - ri;
      const cells = models.map(mm => render(mm, mm.kind === 'affine' && mm.rev ? rr : ri));
      ri += 1;
      if (pad === 1) {
        out.push('|' + cells.map((c, ci) => ' ' + c.padEnd(W[ci] ?? c.length) + ' ').join('|') + '|');
      } else if (pad === 2) {
        out.push('|' + cells.map(c => ' ' + c + ' ').join('|') + '|');
      } else if (sep === '|') {
        out.push(cells.join('|'));
      } else {
        out.push(cells.join(sep));
      }
    }
    return out.join('\n') + '\n';
  } catch {
    return null;
  }
}
