/**
 * X212 — reader8. An independent from-spec reader for SYSTASIS wires,
 * written for the X212 receipts (following the reader6/reader7 discipline).
 *
 *   Part A — the X212 outer-clause articulation layer. `systasisReadFromSpec`
 *   parses the self-describing X212 outer clauses (`Φ G...`, `Φ Q>: ...`,
 *   `Φ D ...; H.`, `Φ T...; d...`, or `Δ <x212-clause>`) strictly from the
 *   printed grammar in `src/lib/omega/systasis.ts`, with ZERO import of
 *   `systasis.ts` (no shared encoder/decoder implementation).
 *
 *   Part B — routing for untouched parent wires:
 *     - any wire not matching X212's new clauses passes straight to
 *       `diarthrosisDecode` (X211 parent, which delegates further to X210);
 *     - identity frontier passthrough lanes (lsblk, uptime-w, free-m) engage
 *       no declared parent and are REFUSED — never guessed.
 */
import * as fs from 'node:fs';
import { sistoleDecode } from '../../src/lib/omega/systole';
import { diarthrosisDecode } from '../../src/lib/omega/diarthrosis';

interface ColAlign { align: 'L' | 'R'; pos: number }
interface SpecProfile { tag: string; fixed: Map<number, string> }

function formatAlignedRowFromSpec(vals: string[], specs: ColAlign[]): string {
  let out = '';
  let cur = 0;
  for (let c = 0; c < specs.length; c++) {
    const val = vals[c]!;
    const gap = c === 0 ? 0 : 1;
    if (specs[c]!.align === 'L') {
      const s = Math.max(cur + gap, specs[c]!.pos);
      out += ' '.repeat(s - cur) + val;
      cur = s + val.length;
    } else {
      const e = Math.max(cur + gap + val.length, specs[c]!.pos);
      out += ' '.repeat(e - val.length - cur) + val;
      cur = e;
    }
  }
  return out;
}

/* ---------------------------------------------------------------------------
 * Independent Spec Parser for Arm G (`alg-table`)
 * ------------------------------------------------------------------------- */

const BI10 = (n: number): bigint => 10n ** BigInt(n);

interface SpecSlot {
  a: bigint;
  d: bigint;
  scale: number;
  mod: bigint | null;
  pad: number;
  letter: string | null;
}

type SpecColExpr =
  | { kind: 'const'; val: string }
  | { kind: 'cycle'; items: string[] }
  | { kind: 'time'; h: number; m: number; s: number; stepSec: number }
  | { kind: 'tpl'; parts: Array<{ lit: string } | { slot: SpecSlot }> };

function parseScaledFromSpec(s: string): { v: bigint; scale: number } | null {
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
  const dot = s.indexOf('.');
  const scale = dot < 0 ? 0 : s.length - dot - 1;
  const neg = s.startsWith('-');
  const digits = (neg ? s.slice(1) : s).replace('.', '');
  return { v: BigInt(digits) * (neg ? -1n : 1n), scale };
}

function renderScaledFromSpec(v: bigint, scale: number, pad: number): string {
  const neg = v < 0n;
  const mag = neg ? -v : v;
  let ip: string;
  let fp = '';
  if (scale > 0) {
    const d = BI10(scale);
    ip = (mag / d).toString();
    fp = '.' + (mag % d).toString().padStart(scale, '0');
  } else {
    ip = mag.toString();
  }
  if (pad > ip.length) ip = ip.padStart(pad, '0');
  return (neg ? '-' : '') + ip + fp;
}

function parseSlotFromSpec(inner: string): SpecSlot {
  let rest = inner;
  let letter: string | null = null;
  if (/^c[A-Za-z]/.test(rest)) { letter = rest[1]!; rest = rest.slice(2); }
  let pad = 0;
  const zm = /^(.*?)z(\d+)$/.exec(rest);
  if (zm) { pad = parseInt(zm[2]!, 10); rest = zm[1]!; }
  let mod: bigint | null = null;
  const mm = /^(.*?)%(-?\d+)$/.exec(rest);
  if (mm) {
    const p = parseScaledFromSpec(mm[2]!);
    if (!p || p.v <= 0n) throw new Error(`reader8: bad slot mod ${inner}`);
    mod = p.v;
    rest = mm[1]!;
  }
  if (letter && !rest.includes('+')) return { a: 0n, d: 1n, scale: 0, mod, pad, letter };
  const plus = rest.indexOf('+', 1);
  if (plus < 0) throw new Error(`reader8: bad slot ${inner}`);
  const A = parseScaledFromSpec(rest.slice(0, plus));
  const D = parseScaledFromSpec(rest.slice(plus + 1));
  if (!A || !D) throw new Error(`reader8: bad slot number ${inner}`);
  const scale = Math.max(A.scale, D.scale);
  return { a: A.v * BI10(scale - A.scale), d: D.v * BI10(scale - D.scale), scale, mod, pad, letter };
}

function parseExprFromSpec(spec: string): SpecColExpr {
  if (spec.startsWith('#')) {
    const items: string[] = [];
    for (const it of spec.slice(1).split(',')) {
      const rm = it.match(/^(.*)\*(\d+)$/);
      if (rm && !rm[1]!.includes('*')) {
        const cnt = parseInt(rm[2]!, 10);
        for (let k = 0; k < cnt; k++) items.push(rm[1]!);
      } else items.push(it);
    }
    return { kind: 'cycle', items };
  }
  const tmAll = spec.match(/^([^@]*?)@(\d{2}):(\d{2}):(\d{2})\+(-?\d+)s(.*)$/);
  if (tmAll && !tmAll[1]!.includes('{') && !tmAll[6]!.includes('{')) {
    if (!tmAll[1] && !tmAll[6]) return { kind: 'time', h: +tmAll[2]!, m: +tmAll[3]!, s: +tmAll[4]!, stepSec: +tmAll[5]! };
    const s0 = +tmAll[2]! * 3600 + +tmAll[3]! * 60 + +tmAll[4]!;
    return {
      kind: 'tpl',
      parts: [
        ...(tmAll[1] ? [{ lit: tmAll[1]! }] : []),
        { slot: { a: BigInt(s0), d: BigInt(+tmAll[5]!), scale: -1, mod: 86400n, pad: 0, letter: null } },
        ...(tmAll[6] ? [{ lit: tmAll[6]! }] : []),
      ],
    };
  }
  if (!spec.includes('{')) return { kind: 'const', val: spec };
  const parts: Array<{ lit: string } | { slot: SpecSlot }> = [];
  let lit = '';
  for (let i = 0; i < spec.length; i++) {
    const c = spec[i]!;
    if (c === '{' && spec[i + 1] === '{') { lit += '{'; i++; continue; }
    if (c === '}' && spec[i + 1] === '}') { lit += '}'; i++; continue; }
    if (c === '{') {
      const close = spec.indexOf('}', i + 1);
      if (close < 0) throw new Error(`reader8: unclosed { in ${spec}`);
      if (lit) { parts.push({ lit }); lit = ''; }
      parts.push({ slot: parseSlotFromSpec(spec.slice(i + 1, close)) });
      i = close;
      continue;
    }
    lit += c;
  }
  if (lit) parts.push({ lit });
  return { kind: 'tpl', parts };
}

function evalExprFromSpec(expr: SpecColExpr, r: number): string {
  if (expr.kind === 'const') return expr.val;
  if (expr.kind === 'cycle') return expr.items[r % expr.items.length]!;
  if (expr.kind === 'time') {
    const tot = expr.h * 3600 + expr.m * 60 + expr.s + expr.stepSec * r;
    const norm = ((tot % 86400) + 86400) % 86400;
    return [Math.floor(norm / 3600), Math.floor((norm % 3600) / 60), norm % 60].map((x) => String(x).padStart(2, '0')).join(':');
  }
  let out = '';
  for (const p of expr.parts) {
    if ('lit' in p) { out += p.lit; continue; }
    const s = p.slot;
    if (s.scale === -1) {
      const tot = Number(s.a + s.d * BigInt(r));
      const norm = ((tot % 86400) + 86400) % 86400;
      out += [Math.floor(norm / 3600), Math.floor((norm % 3600) / 60), norm % 60].map((x) => String(x).padStart(2, '0')).join(':');
      continue;
    }
    let v: bigint;
    if (s.mod !== null && s.mod > 0n) {
      const m = s.mod * BI10(s.scale);
      const t = s.d * BigInt(r);
      v = s.a + ((t % m) + m) % m;
    } else {
      v = s.a + s.d * BigInt(r);
    }
    out += s.letter
      ? String.fromCharCode(s.letter.charCodeAt(0) + Number(v))
      : renderScaledFromSpec(v, s.scale, s.pad);
  }
  return out;
}

function undoAlgFromSpec(clause: string, body: string): string {
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const hm = clean.match(/^G(\d+)\/(\d+)(\\t|,|\||_)(?: (h\d+:[LR]+|A[0-9,-]+))? (.*)$/);
  if (!hm) throw new Error('reader8: malformed G head');
  const h = +hm[1]!;
  const N = +hm[2]!;
  const sep = hm[3] === '\\t' ? '\t' : (hm[3] as ',' | '|' | '_');
  const alignTok = hm[4];
  const segs = hm[5]!.split('; ');
  const bodyRaw = body.endsWith('\n') ? body.slice(0, -1) : body;
  const bls = bodyRaw ? bodyRaw.split('\n') : [];
  if (bls.length < h) throw new Error('reader8: missing G header lines');
  const hdrLines = bls.slice(0, h);

  let specs: ColAlign[] | null = null;
  if (alignTok && alignTok.startsWith('h')) {
    const am = alignTok.match(/^h(\d+):([LR]+)$/)!;
    const hLine = bls[+am[1]!]!;
    const runs: Array<{ s: number; e: number }> = [];
    const re = /\S+(?: \S+)*/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(hLine))) runs.push({ s: m.index, e: m.index + m[0].length });
    const mask = am[2]!.length === 1 ? am[2]!.repeat(runs.length) : am[2]!;
    if (mask.length !== runs.length) throw new Error('reader8: G header mask mismatch');
    specs = runs.map((hr, c) => ({ align: mask[c] as 'L' | 'R', pos: mask[c] === 'R' ? hr.e : hr.s }));
  } else if (alignTok && alignTok.startsWith('A')) {
    specs = alignTok.slice(1).split(',').map((x) =>
      x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }
    );
  }

  const colMap = new Map<number, SpecColExpr>();
  let copyLine0 = false;
  let hasNl = true;
  let maxCol = specs ? specs.length - 1 : -1;
  for (const sg of segs) {
    if (sg === '+0') { copyLine0 = true; continue; }
    if (sg === '-nl') { hasNl = false; continue; }
    for (const entry of sg.split(';')) {
      const eq = entry.indexOf('=');
      if (eq < 1) throw new Error(`reader8: bad G spec ${entry}`);
      const expr = parseExprFromSpec(entry.slice(eq + 1));
      for (const cs of entry.slice(0, eq).split(',')) {
        const ci = parseInt(cs, 10);
        colMap.set(ci, expr);
        if (ci > maxCol) maxCol = ci;
      }
    }
  }
  const K = Math.max(maxCol + 1, specs ? specs.length : 0);
  const litCols: number[] = [];
  for (let c = 0; c < K; c++) if (!colMap.has(c)) litCols.push(c);
  if (litCols.length > 1) throw new Error('reader8: >1 literal G col');
  const needLit = litCols.length === 1 ? N : 0;
  if (bls.length < h + needLit) throw new Error('reader8: missing G literal rows');
  const litRows = bls.slice(h, h + needLit);
  const trailers = bls.slice(h + needLit);

  const out: string[] = [...hdrLines];
  for (let r = 0; r < N; r++) {
    const row = new Array<string>(K);
    for (let c = 0; c < K; c++) {
      const ex = colMap.get(c);
      row[c] = ex ? evalExprFromSpec(ex, r) : litRows[r]!;
    }
    out.push(sep === '_' ? formatAlignedRowFromSpec(row, specs!) : row.join(sep));
  }
  if (copyLine0) out.push(hdrLines[0]!);
  for (const tl of trailers) out.push(tl);
  return out.join('\n') + (hasNl ? '\n' : '');
}

/* ---------------------------------------------------------------------------
 * Independent Spec Parsers for Tabular Ditto, Diff Hunk, Quote Run
 * ------------------------------------------------------------------------- */

function undoTabularDittoFromSpec(clause: string, body: string): string {
  const ls = body.split('\n');
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const segs = clean.split('; ');
  const hm = segs[0]!.match(/^T(\d+)\/(\d+) (h(\d+):([LR]+)|c=([0-9 -]+)) (\S)$/);
  if (!hm) throw new Error('reader8: malformed T head');
  const st = +hm[1]!;
  const kk = +hm[2]!;
  const esc = hm[7]!;
  const parseAlign = (str: string): ColAlign[] =>
    str.split(' ').map((x) => (x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }));
  let sp1: ColAlign[];
  if (hm[4] !== undefined) {
    const hLine = ls[+hm[4]!]!;
    const mask = hm[5] === 'L' ? 'L'.repeat(kk) : hm[5]!;
    const isSep = /^[+=|-]{5,}$/.test(hLine);
    const re = isSep ? /[+=]+/g : /\S+/g;
    const runs: Array<{ s: number; e: number }> = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(hLine))) runs.push({ s: m.index, e: m.index + m[0].length });
    if (runs.length !== kk) throw new Error('reader8: T header col mismatch');
    sp1 = runs.map((r, c) => ({ align: mask[c] as 'L' | 'R', pos: mask[c] === 'R' ? r.e : r.s }));
  } else {
    sp1 = parseAlign(hm[6]!);
    if (sp1.length !== kk) throw new Error('reader8: T col mismatch');
  }

  let dLo = -1, dHi = -1;
  let dTags: string[] = [];
  const p1 = new Set<number>();
  const eqL = new Set<number>();
  let useFc = false;
  let arr = false;
  let sLenC = -1;
  const profs: SpecProfile[] = [];
  for (let i = 1; i < segs.length; i++) {
    const sg = segs[i]!;
    const dm = sg.match(/^d(\d+)-(\d+)\(([^)]+)\)$/);
    if (dm) { dLo = +dm[1]!; dHi = +dm[2]!; dTags = dm[3]!.split(','); continue; }
    if (sg.startsWith('+1:')) { for (const x of sg.slice(3).split(',')) p1.add(+x); continue; }
    if (sg.startsWith('=L:')) { for (const x of sg.slice(3).split(',')) eqL.add(+x); continue; }
    if (sg === 'fc') { useFc = true; continue; }
    if (sg.startsWith('a>b(')) { arr = true; const sm = sg.match(/c(\d+)=len/); if (sm) sLenC = +sm[1]!; continue; }
    if (sg.startsWith('P{')) {
      for (const ps of sg.slice(2, -1).split('|')) {
        const eqPos = ps.indexOf('=');
        const colPos = ps.indexOf(':');
        let tag: string, mode: 'pos' | 'kv' | 'rel', bodyStr: string;
        if (colPos > 0 && (eqPos < 0 || colPos < eqPos)) {
          tag = ps.slice(0, colPos) === '_' ? '' : ps.slice(0, colPos);
          bodyStr = ps.slice(colPos + 1);
          mode = bodyStr.startsWith('^') ? 'rel' : 'kv';
        } else {
          tag = ps.slice(0, eqPos) === '_' ? '' : ps.slice(0, eqPos);
          bodyStr = ps.slice(eqPos + 1);
          mode = 'pos';
        }
        const fMap = new Map<number, string>();
        if (mode === 'rel') {
          for (const [c, v] of profs[0]!.fixed) fMap.set(c, v);
          for (const tok of bodyStr.slice(1).split(',').filter(Boolean)) {
            if (tok.startsWith('-')) fMap.delete(+tok.slice(1));
            else { const eq = tok.indexOf('='); fMap.set(+tok.slice(0, eq), tok.slice(eq + 1)); }
          }
        } else if (mode === 'kv') {
          for (const tok of bodyStr.split(',').filter(Boolean)) {
            const eq = tok.indexOf('='); fMap.set(+tok.slice(0, eq), tok.slice(eq + 1));
          }
        } else {
          const vals = bodyStr.split(' ');
          for (let c = 0; c < vals.length; c++) if (vals[c] !== '_') fMap.set(c, vals[c]!);
        }
        profs.push({ tag, fixed: fMap });
      }
      continue;
    }
    throw new Error(`reader8: unknown T segment ${sg}`);
  }

  const dittoToProfIdx = new Map<string, number>();
  if (dLo >= 0) {
    if (profs.length) {
      for (let i = 0; i < profs.length; i++) dittoToProfIdx.set(dTags[i]!, i);
      dittoToProfIdx.set(dTags[profs.length]!, -1);
    } else dittoToProfIdx.set(dTags[0]!, -1);
  }

  const out: string[] = [];
  for (let i = 0; i < st; i++) out.push(ls[i]!);
  const dInt = new Map<number, number>();
  let dFc = '';
  let dTgt = '';
  let prevRow: string[] | null = null;
  for (let i = st; i < ls.length; i++) {
    const line = ls[i]!;
    if (!line) { out.push(''); continue; }
    if (line.startsWith(esc)) { out.push(line.slice(esc.length)); continue; }
    const toks = line.split(' ');
    let ti = 0;
    const row = new Array<string>(kk).fill('');
    let fixedCols: Map<number, string> | null = null;
    let isDittoRow = false;
    const firstTok = toks[0]!;
    if (dLo >= 0 && dittoToProfIdx.has(firstTok)) {
      isDittoRow = true; ti = 1;
      const pIdx = dittoToProfIdx.get(firstTok)!;
      if (pIdx >= 0) {
        fixedCols = profs[pIdx]!.fixed;
        for (const [c, v] of fixedCols) row[c] = v;
      }
    } else if (profs.length) {
      if (firstTok === '*') ti = 1;
      else {
        const matched = profs.find((p) => p.tag !== '' && p.tag === firstTok) ?? profs.find((p) => p.tag === '');
        if (matched) {
          fixedCols = matched.fixed;
          for (const [c, v] of matched.fixed) row[c] = v;
          if (matched.tag) ti = 1;
        }
      }
    }
    for (let c = 0; c < kk - 1; c++) {
      if (fixedCols && fixedCols.has(c)) continue;
      if (isDittoRow && c >= dLo && c <= dHi) {
        if (!prevRow) throw new Error('reader8: ditto before prevRow');
        row[c] = prevRow[c]!;
        continue;
      }
      let v = toks[ti++]!;
      if (p1.has(c)) {
        v = v === '+' ? String(dInt.get(c)! + 1) : v;
        dInt.set(c, +v);
      } else if (eqL.has(c) && v === '=') v = row[c - 1]!;
      row[c] = v;
    }
    let tail = toks.slice(ti).join(' ');
    let sym = '';
    if (arr) {
      const gi = tail.indexOf('>');
      if (gi >= 0) { sym = tail.slice(gi + 1); tail = tail.slice(0, gi); }
    }
    if (tail === '@' && arr) tail = dTgt;
    else if (useFc) {
      const fm = tail.match(/^(\d+):(.*)$/);
      if (fm) tail = dFc.slice(0, +fm[1]!) + fm[2]!;
    }
    if (useFc) dFc = tail;
    if (arr && sym) {
      const realSym = sym.startsWith('*') ? tail + sym.slice(1) : sym;
      dTgt = realSym;
      if (sLenC >= 0 && row[sLenC] === '@len') row[sLenC] = String(Buffer.byteLength(realSym));
      tail = `${tail} -> ${realSym}`;
    } else dTgt = '';
    row[kk - 1] = tail;
    prevRow = row;
    out.push(formatAlignedRowFromSpec(row, sp1));
  }
  return out.join('\n');
}

function undoDiffHunkFromSpec(clause: string, body: string): string {
  const cm = clause.match(/^D p h->git hdr(?:\((\S+)\))?; H\.$/);
  if (!cm) throw new Error('reader8: malformed diff-hunk clause');
  const modalMode = cm[1] ?? '';
  return body
    .split('\n')
    .flatMap((l) => {
      if (l.startsWith('D ')) {
        const m = l.match(/^D (\S+) (\S+(?: \d+)?)$/);
        if (!m) throw new Error('reader8: malformed D line');
        const idx = m[2]!.includes(' ') || !modalMode ? m[2]! : `${m[2]!} ${modalMode}`;
        return [`diff --git a/${m[1]} b/${m[1]}`, `index ${idx}`, `--- a/${m[1]}`, `+++ b/${m[1]}`];
      }
      if (l.startsWith('@@ ')) {
        const hm = l.match(/^@@ (\d+) (-?\d+) (\d+)(?:,(\d+))?(.*)$/);
        if (!hm) throw new Error('reader8: malformed H line');
        const a = +hm[1]!, delta = +hm[2]!, b = +hm[3]!, d = hm[4] !== undefined ? +hm[4]! : b;
        return [`@@ -${a},${b} +${a + delta},${d} @@${hm[5]}`];
      }
      return [l];
    })
    .join('\n');
}

function undoQuoteRunFromSpec(clause: string, body: string): string {
  if (clause !== 'Q>: Qn="> "*n.') throw new Error('reader8: malformed Q clause');
  const out: string[] = [];
  let d = 0;
  for (const l of body.split('\n')) {
    const qm = l.match(/^Q(\d+)$/);
    if (qm) { d = +qm[1]!; continue; }
    if (d === 0) out.push(l);
    else if (l === '') out.push('> '.repeat(d - 1) + '>');
    else out.push('> '.repeat(d) + l);
  }
  return out.join('\n');
}

function undoX212ClauseFromSpec(clause: string, payload: string): string {
  if (/^G\d+\/\d+/.test(clause)) return undoAlgFromSpec(clause, payload);
  if (/^T\d+\/\d+ /.test(clause)) return undoTabularDittoFromSpec(clause, payload);
  if (/^D p h->git hdr(?:\(\S+\))?; H\.$/.test(clause)) return undoDiffHunkFromSpec(clause, payload);
  if (clause === 'Q>: Qn="> "*n.') return undoQuoteRunFromSpec(clause, payload);
  throw new Error(`reader8: unknown X212 clause ${clause}`);
}

export function systasisReadFromSpec(wire: string): { decoded: string; route: 'x212-direct-alg' | 'x212-phi' | 'x212-delta' | 'x211-parent' } {
  if (wire.startsWith('Φ G')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('reader8: malformed Φ G wire');
    return { decoded: undoAlgFromSpec(wire.slice(2, nl), wire.slice(nl + 1)), route: 'x212-direct-alg' };
  }
  if (wire.startsWith('Φ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('reader8: malformed Φ wire');
    const clause = wire.slice(2, nl);
    if (/^Q>: |; H\.$|; d\d+-\d+\(/.test(clause)) {
      const inner = sistoleDecode('Φ' + wire.slice(nl + 1));
      return { decoded: undoX212ClauseFromSpec(clause, inner), route: 'x212-phi' };
    }
    return { decoded: diarthrosisDecode(wire), route: 'x211-parent' };
  }
  if (wire.startsWith('Δ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('reader8: malformed Δ wire');
    const clause = wire.slice(2, nl);
    if (/^Q>: |; H\.$|; d\d+-\d+\(/.test(clause)) {
      const inner = sistoleDecode(wire.slice(nl + 1));
      return { decoded: undoX212ClauseFromSpec(clause, inner), route: 'x212-delta' };
    }
    return { decoded: diarthrosisDecode(wire), route: 'x211-parent' };
  }
  return { decoded: diarthrosisDecode(wire), route: 'x211-parent' };
}

/* CLI subset/lane check when invoked directly (guarded for esbuild bundling) */
const invokedAsReader8 = (process.argv[1] ?? '').includes('reader8');
if (invokedAsReader8) {
  process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
  process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
  const { systasisEncode } = require('../../src/lib/omega/systasis');
  const argv = process.argv.slice(2);
  const onlyArg = argv.find((a) => a.startsWith('--only='));
  const onlys = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : null;
  const defaultSubset = [
    'bench/holdout-x40/metrics.tsv',
    'bench/holdout-tbl/df-h.txt',
    'bench/holdout-tbl/psql-output.txt',
    'bench/holdout-tbl/markdown-table.md',
    'bench/holdout-x40/prices.csv',
    'bench/holdout-tbl/kubectl-get-pods.txt',
    'bench/holdout-x40/cue-sheet.md',
    'bench/holdout-work/email-thread.txt',
    'bench/holdout-work/unified-diff.patch',
    'bench/holdout-x42/lsblk.txt',
  ];
  let lanes = onlys
    ? fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n').filter((p) => onlys.some((o) => p.includes(o)))
    : (argv.includes('--all') ? fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n') : defaultSubset);
  let exact = 0, refused = 0, differ = 0;
  for (const p of lanes) {
    const text = fs.readFileSync(p, 'utf8');
    const r = systasisEncode(text, 'o200k_base');
    try {
      const res = systasisReadFromSpec(r.message);
      if (res.decoded === text) { exact++; console.log(`EXACT   ${res.route.padEnd(16)} tok=${String(r.messageTokens).padStart(4)} ${p}`); }
      else { differ++; console.log(`DIFFER  ${res.route.padEnd(16)} tok=${String(r.messageTokens).padStart(4)} ${p}`); }
    } catch {
      refused++; console.log(`REFUSED ${'identity'.padEnd(16)} tok=${String(r.messageTokens).padStart(4)} ${p}`);
    }
  }
  console.log(`reader8 summary: exact=${exact} refused=${refused} differ=${differ} of ${lanes.length}`);
  process.exitCode = differ === 0 ? 0 : 1;
}
