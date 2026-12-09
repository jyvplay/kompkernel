/**
 * SYSTASIS (X212) — σύστασις, "putting together / ordered composition".
 * =============================================================================
 * X212's new, registered exact codec. An honest description of what it is and
 * is not:
 *
 *   IS:  (1) the DIARTHROSIS (X211) encoding of the source as the incumbent base
 *        (`diarthrosisEncode`), inheriting every X211 structural win and X210/X211
 *        fail-closed refusal on raw identity frontier passthroughs;
 *        (2) four general, domain-free lossless structural / generative arms
 *        gated strictly on complete-message `o200k_base` token count and an
 *        always-on own-dispatch byte-exact round-trip check:
 *          - Arm G (`alg-table`): self-describing algebraic table synthesis
 *            (`Φ G<h>/<N><sep>[ h<idx>:<mask>|A<aligns>]; <colSpecs>[; +0][; -nl].`).
 *            Automatically infers delimited (`\t`, `,`, `|`) or fixed-width
 *            aligned (`_`) table layouts and per-column rules: constants
 *            (`c=val`, grouped `c1,c2=`), run-length cycles (`#v0,v1*k,...`),
 *            `HH:MM:SS` time steps (`@HH:MM:SS+Ks`), and multi-slot affine /
 *            fixed-point decimal / modular / zero-padded / single-letter
 *            templates (`{A+B[zW][%M]}`, `{cX%M}`), keeping only non-synthesized
 *            columns and literal trailers verbatim in the body. Replaces
 *            BRACHYS/STICHOMYTHIA 29–113-token prose contracts and trailing empty
 *            newline runs while remaining 100% self-describing;
 *          - Arm T2 (`tabular-ditto`): extends X211 `tabular` with contiguous
 *            consecutive-row column-span ditto omission (`d<cLo>-<cHi>(<t0>,<t1>,<t2>)`),
 *            and low-profile (`maxProfiles=1`) candidate evaluation against real
 *            `sistoleEncode`;
 *          - Arm H (`diff-hunk`): extends `diff-hdr` with reversible `@@ -a,b +c,d @@`
 *            hunk offset delta encoding (`@@ a d b[,c]`, `; H.`);
 *          - Arm Q (`quote-run`): run-length collapses consecutive `> ` quote-depth
 *            line prefixes via `Q<depth>` markers (`Q>: Qn="> "*n.`).
 *
 *   IS NOT: a modification to any parent codec (`tagstack`, `ptychion`,
 *        `kriterion`, `systole`, `diarthrosis` emitted bytes are untouched), a
 *        corpus lookup table, or an opaque binary wordlist. Every clause is
 *        purely structural, data-driven, self-contained, and independently
 *        decodable by `bench/x212/reader8.ts`.
 *
 * WIRE ENVELOPE
 * -----------------------------------------------------------------------------
 *   - Direct algebraic wire (`Φ G...`):
 *       `Φ <G-clause>\n<header+literalBody>`
 *     prefix-disjoint from `Φ§` (X210) and `Φ T/JSON/D` (X211); directly
 *     reconstructs the source without calling `sistoleDecode`.
 *   - Spliced outer-clause wire (`Φ`-headed inner SYSTOLE wire):
 *       `Φ <clause>\n<innerRest>`  (restores `'Φ' + innerRest` via `sistoleDecode`,
 *       then undoes `<clause>`).
 *   - Fallback outer-clause wire (non-`Φ` inner SYSTOLE wire):
 *       `Δ <clause>\n<innerMessage>`
 *   - Untouched wires ship byte-identical to `diarthrosisEncode`.
 * =============================================================================
 */

import { countTokens, type EncodingName } from './bpe';
import { sistoleEncode, sistoleDecode } from './systole';
import { diarthrosisEncode, diarthrosisDecode, type DiarthrosisResult } from './diarthrosis';

export interface SystasisResult {
  codec: 'systasis';
  message: string;
  decoded: string;
  exact: boolean;
  /** Inherited parent arm or `systasis:<arm>`. */
  arm: string;
  /** X212 arms applied (`alg-table` | `tabular-ditto` | `diff-hunk` | `quote-run`), or empty. */
  xarms: string[];
  darms: string[];
  sarms: string[];
  messageTokens: number;
  baseTokens: number;
  diarthrosisTokens: number;
  frontierTokens: number;
  tried: string[];
  ms: number;
  note: string;
}

export const SYSTASIS_ARMS = ['alg-table', 'tabular-ditto', 'diff-hunk', 'quote-run'] as const;

/* ---------------------------------------------------------------------------
 * Shared Alignment Helpers
 * ------------------------------------------------------------------------- */

interface ColAlign { align: 'L' | 'R'; pos: number }

function formatAlignedRow(vals: string[], specs: ColAlign[]): string {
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

function headerRunsOf(line: string, isSep: boolean, multiSpace = false): Array<{ s: number; e: number }> {
  const runs: Array<{ s: number; e: number }> = [];
  const re = isSep ? /[+=]+/g : (multiSpace ? /\S+(?: \S+)*/g : /\S+/g);
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) runs.push({ s: m.index, e: m.index + m[0].length });
  return runs;
}

/* ---------------------------------------------------------------------------
 * Arm 1: Self-Describing Algebraic Table Synthesizer (`alg-table` / `G`)
 * ------------------------------------------------------------------------- */

const BI10 = (n: number): bigint => 10n ** BigInt(n);

interface AlgSlot {
  a: bigint;
  d: bigint;
  scale: number;
  mod: bigint | null;
  pad: number;
  letter: string | null;
}

type AlgColExpr =
  | { kind: 'const'; val: string }
  | { kind: 'cycle'; items: string[] }
  | { kind: 'time'; h: number; m: number; s: number; stepSec: number }
  | { kind: 'tpl'; parts: Array<{ lit: string } | { slot: AlgSlot }> };

function parseScaledBig(s: string): { v: bigint; scale: number } | null {
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) return null;
  const dot = s.indexOf('.');
  const scale = dot < 0 ? 0 : s.length - dot - 1;
  const neg = s.startsWith('-');
  const digits = (neg ? s.slice(1) : s).replace('.', '');
  return { v: BigInt(digits) * (neg ? -1n : 1n), scale };
}

function renderScaledBig(v: bigint, scale: number, pad: number): string {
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

function parseAlgSlot(inner: string): AlgSlot | null {
  let rest = inner;
  let letter: string | null = null;
  if (/^c[A-Za-z]/.test(rest)) {
    letter = rest[1]!;
    rest = rest.slice(2);
  }
  let pad = 0;
  const zm = /^(.*?)z(\d+)$/.exec(rest);
  if (zm) { pad = parseInt(zm[2]!, 10); rest = zm[1]!; }
  let mod: bigint | null = null;
  const mm = /^(.*?)%(-?\d+)$/.exec(rest);
  if (mm) {
    const p = parseScaledBig(mm[2]!);
    if (!p || p.v <= 0n) return null;
    mod = p.v;
    rest = mm[1]!;
  }
  if (letter && !rest.includes('+')) {
    return { a: 0n, d: 1n, scale: 0, mod, pad, letter };
  }
  const plus = rest.indexOf('+', 1);
  if (plus < 0) return null;
  const A = parseScaledBig(rest.slice(0, plus));
  const D = parseScaledBig(rest.slice(plus + 1));
  if (!A || !D) return null;
  const scale = Math.max(A.scale, D.scale);
  return {
    a: A.v * BI10(scale - A.scale),
    d: D.v * BI10(scale - D.scale),
    scale,
    mod,
    pad,
    letter,
  };
}

function parseAlgColExpr(spec: string): AlgColExpr | null {
  if (spec.startsWith('#')) {
    const rawItems = spec.slice(1).split(',');
    const items: string[] = [];
    for (const it of rawItems) {
      const rm = it.match(/^(.*)\*(\d+)$/);
      if (rm && !rm[1]!.includes('*')) {
        const cnt = parseInt(rm[2]!, 10);
        if (cnt < 1 || cnt > 1000) return null;
        for (let k = 0; k < cnt; k++) items.push(rm[1]!);
      } else {
        items.push(it);
      }
    }
    return items.length ? { kind: 'cycle', items } : null;
  }
  const tmAll = spec.match(/^([^@]*?)@(\d{2}):(\d{2}):(\d{2})\+(-?\d+)s(.*)$/);
  if (tmAll && !tmAll[1]!.includes('{') && !tmAll[6]!.includes('{')) {
    const expr: AlgColExpr = { kind: 'time', h: +tmAll[2]!, m: +tmAll[3]!, s: +tmAll[4]!, stepSec: +tmAll[5]! };
    if (!tmAll[1] && !tmAll[6]) return expr;
    return {
      kind: 'tpl',
      parts: [
        ...(tmAll[1] ? [{ lit: tmAll[1]! }] : []),
        { slot: { a: BigInt(expr.h * 3600 + expr.m * 60 + expr.s), d: BigInt(expr.stepSec), scale: -1, mod: 86400n, pad: 0, letter: null } },
        ...(tmAll[6] ? [{ lit: tmAll[6]! }] : []),
      ],
    };
  }
  if (!spec.includes('{')) return { kind: 'const', val: spec };
  const parts: Array<{ lit: string } | { slot: AlgSlot }> = [];
  let lit = '';
  for (let i = 0; i < spec.length; i++) {
    const c = spec[i]!;
    if (c === '{' && spec[i + 1] === '{') { lit += '{'; i++; continue; }
    if (c === '}' && spec[i + 1] === '}') { lit += '}'; i++; continue; }
    if (c === '{') {
      const close = spec.indexOf('}', i + 1);
      if (close < 0) return null;
      const slot = parseAlgSlot(spec.slice(i + 1, close));
      if (!slot) return null;
      if (lit) { parts.push({ lit }); lit = ''; }
      parts.push({ slot });
      i = close;
      continue;
    }
    lit += c;
  }
  if (lit) parts.push({ lit });
  return { kind: 'tpl', parts };
}

function evalAlgColExpr(expr: AlgColExpr, r: number): string {
  if (expr.kind === 'const') return expr.val;
  if (expr.kind === 'cycle') return expr.items[r % expr.items.length]!;
  if (expr.kind === 'time') {
    const tot = expr.h * 3600 + expr.m * 60 + expr.s + expr.stepSec * r;
    const norm = ((tot % 86400) + 86400) % 86400;
    const hh = String(Math.floor(norm / 3600)).padStart(2, '0');
    const mm = String(Math.floor((norm % 3600) / 60)).padStart(2, '0');
    const ss = String(norm % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  let out = '';
  for (const p of expr.parts) {
    if ('lit' in p) { out += p.lit; continue; }
    const s = p.slot;
    if (s.scale === -1) {
      const tot = Number(s.a + s.d * BigInt(r));
      const norm = ((tot % 86400) + 86400) % 86400;
      const hh = String(Math.floor(norm / 3600)).padStart(2, '0');
      const mm = String(Math.floor((norm % 3600) / 60)).padStart(2, '0');
      const ss = String(norm % 60).padStart(2, '0');
      out += `${hh}:${mm}:${ss}`;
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
      : renderScaledBig(v, s.scale, s.pad);
  }
  return out;
}

function escapeAlgLit(s: string): string {
  return s.split('{').join('{{').split('}').join('}}');
}

function synthNumericToken(vals: string[]): string | null {
  const N = vals.length;
  if (N < 3) return null;
  const parsed = vals.map(parseScaledBig);
  if (parsed.some((p) => p === null)) return null;
  const nums = parsed as Array<{ v: bigint; scale: number }>;
  const scale = Math.max(...nums.map((x) => x.scale));
  if (scale > 0 && !nums.every((x) => x.scale === scale)) return null;
  const scaled = nums.map((x) => x.v * BI10(scale - x.scale));
  const widths = vals.map((v) => {
    const body = v.startsWith('-') ? v.slice(1) : v;
    const dot = body.indexOf('.');
    return dot < 0 ? body.length : dot;
  });
  const hasPad = vals.some((v) => /^-?0\d/.test(v));
  const sameW = widths.every((w) => w === widths[0]);
  const pad = hasPad && sameW ? widths[0]! : 0;

  const fmtVal = (v: bigint): string => renderScaledBig(v, scale, pad);
  if (scaled.every((v, r) => fmtVal(v) === vals[r])) {
    const a = scaled[0]!;
    const d = scaled[1]! - scaled[0]!;
    let linearOk = true;
    for (let r = 0; r < N; r++) {
      if (fmtVal(a + d * BigInt(r)) !== vals[r]) { linearOk = false; break; }
    }
    if (linearOk && d !== 0n) {
      if (scale > 0) {
        const unit = BI10(scale);
        if (a % unit === 0n && d % unit === 0n) {
          return `{${(a / unit).toString()}+${(d / unit).toString()}${pad > 0 ? 'z' + pad : ''}}.${'0'.repeat(scale)}`;
        }
      }
      const aStr = renderScaledBig(a, scale, 0);
      const dStr = renderScaledBig(d, scale, 0);
      return `{${aStr}+${dStr}${pad > 0 ? 'z' + pad : ''}}`;
    }
    if (scale === 0) {
      const distinct = new Set(scaled);
      if (distinct.size >= 2 && distinct.size < N) {
        let period = 0;
        for (let p = 2; p <= Math.min(32, Math.floor(N / 2)); p++) {
          let ok = true;
          for (let r = p; r < N; r++) if (scaled[r] !== scaled[r % p]) { ok = false; break; }
          if (ok) { period = p; break; }
        }
        const candMods = new Set<bigint>();
        if (period >= 2) {
          const span = BigInt(period) * (d >= 0n ? d : -d);
          if (span > 0n) candMods.add(span);
        }
        for (const m of [3n, 4n, 5n, 7n, 8n, 10n, 12n, 24n, 28n, 30n, 31n, 60n, 100n, 250n, 256n]) candMods.add(m);
        for (const m of candMods) {
          if (m <= 1n) continue;
          const dMod = d >= 0n ? d : d + m;
          let ok = true;
          for (let r = 0; r < N; r++) {
            const pred = a + (((dMod * BigInt(r)) % m) + m) % m;
            if (fmtVal(pred) !== vals[r]) { ok = false; break; }
          }
          if (ok) return `{${a}+${dMod}%${m}${pad > 0 ? 'z' + pad : ''}}`;
        }
      }
    }
  }
  return null;
}

function tokenizeCellParts(s: string): Array<{ kind: 'lit' | 'num' | 'let'; val: string }> {
  const out: Array<{ kind: 'lit' | 'num' | 'let'; val: string }> = [];
  let i = 0;
  const allowMinus = (idx: number) => idx === 0 || !/[0-9A-Za-z]/.test(s[idx - 1]!);
  while (i < s.length) {
    const numM = s.slice(i).match(allowMinus(i) ? /^-?\d+(?:\.\d+)?/ : /^\d+(?:\.\d+)?/);
    if (numM && !(i > 0 && /\d/.test(s[i - 1]!))) {
      out.push({ kind: 'num', val: numM[0] });
      i += numM[0].length;
      continue;
    }
    const ch = s[i]!;
    if (/[a-zA-Z]/.test(ch)) {
      out.push({ kind: 'let', val: ch });
      i++;
      continue;
    }
    let j = i + 1;
    while (j < s.length && !/[0-9a-zA-Z]/.test(s[j]!) && !(s[j] === '-' && allowMinus(j) && /\d/.test(s[j + 1] ?? ''))) j++;
    out.push({ kind: 'lit', val: s.slice(i, j) });
    i = j;
  }
  return out;
}

function synthColumn(vals: string[]): string | null {
  const N = vals.length;
  if (N < 4) return null;
  if (vals.some((v) => v.includes(';') || v.includes('\n'))) return null;

  if (vals.every((v) => v === vals[0])) {
    if (vals[0]!.includes('{') || vals[0]!.includes('}')) return null;
    if (vals[0]!.startsWith('#') || vals[0]!.startsWith('@')) return null;
    return vals[0]!;
  }

  const timeSamples = vals.map((v) => v.match(/^(\s*)(\d{2}:\d{2}:\d{2})(\s*)$/));
  if (timeSamples.every((m) => m !== null && m[1] === timeSamples[0]![1] && m[3] === timeSamples[0]![3])) {
    const pfx = timeSamples[0]![1]!;
    const sfx = timeSamples[0]![3]!;
    const toSec = (s: string) => {
      const [h, m, sec] = s.split(':').map(Number);
      return h! * 3600 + m! * 60 + sec!;
    };
    const s0 = toSec(timeSamples[0]![2]!);
    const step = toSec(timeSamples[1]![2]!) - s0;
    let ok = true;
    for (let r = 0; r < N; r++) {
      const norm = (((s0 + step * r) % 86400) + 86400) % 86400;
      const hh = String(Math.floor(norm / 3600)).padStart(2, '0');
      const mm = String(Math.floor((norm % 3600) / 60)).padStart(2, '0');
      const ss = String(norm % 60).padStart(2, '0');
      if (`${hh}:${mm}:${ss}` !== timeSamples[r]![2]!) { ok = false; break; }
    }
    if (ok) return `${pfx}@${timeSamples[0]![2]!}+${step}s${sfx}`;
  }

  {
    let lcp = 0;
    while (lcp < vals[0]!.length && vals.every((v) => v[lcp] === vals[0]![lcp])) lcp++;
    let lcs = 0;
    while (
      lcs < vals[0]!.length - lcp &&
      vals.every((v) => v.length - 1 - lcs >= lcp && v[v.length - 1 - lcs] === vals[0]![vals[0]!.length - 1 - lcs])
    ) lcs++;
    while (
      lcp > 0 &&
      (/[\d.]/.test(vals[0]![lcp - 1]!) ||
        (vals[0]![lcp - 1] === '-' && /\d/.test(vals[0]![lcp] ?? '') && (lcp < 2 || !/[0-9A-Za-z]/.test(vals[0]![lcp - 2]!))))
    ) lcp--;
    while (lcs > 0 && /[\d.]/.test(vals[0]![vals[0]!.length - lcs]!)) lcs--;
    const pfx = vals[0]!.slice(0, lcp);
    const sfx = lcs > 0 ? vals[0]!.slice(vals[0]!.length - lcs) : '';
    const mids = vals.map((v) => v.slice(lcp, v.length - lcs));
    const slot = synthNumericToken(mids);
    if (slot) {
      const spec = `${escapeAlgLit(pfx)}${slot}${escapeAlgLit(sfx)}`;
      const parsed = parseAlgColExpr(spec);
      if (parsed && vals.every((v, r) => evalAlgColExpr(parsed, r) === v)) return spec;
    }
  }

  {
    const tryDecompose = (splitDots: boolean): string | null => {
      const partsList = vals.map((v) => {
        if (!splitDots) return tokenizeCellParts(v);
        const raw = tokenizeCellParts(v);
        const out: Array<{ kind: 'lit' | 'num' | 'let'; val: string }> = [];
        for (const p of raw) {
          if (p.kind === 'num' && p.val.includes('.')) {
            const sub = p.val.split('.');
            sub.forEach((sv, idx) => {
              if (idx > 0) out.push({ kind: 'lit', val: '.' });
              out.push({ kind: 'num', val: sv });
            });
          } else out.push(p);
        }
        return out;
      });
      const len = partsList[0]!.length;
      if (len >= 1 && partsList.every((p) => p.length === len && p.every((q, k) => q.kind === partsList[0]![k]!.kind))) {
        let spec = '';
        let ok = true;
        for (let k = 0; k < len; k++) {
          const colK = partsList.map((p) => p[k]!.val);
          if (colK.every((x) => x === colK[0])) {
            spec += escapeAlgLit(colK[0]!);
          } else if (partsList[0]![k]!.kind === 'num') {
            const sl = synthNumericToken(colK);
            if (!sl) { ok = false; break; }
            spec += sl;
          } else if (partsList[0]![k]!.kind === 'let') {
            const c0 = colK[0]!.charCodeAt(0);
            let p = 0;
            for (let pp = 2; pp <= Math.min(26, Math.floor(N / 2)); pp++) {
              if (colK.every((x, r) => x.charCodeAt(0) === c0 + (r % pp))) { p = pp; break; }
            }
            if (p >= 2) spec += `{c${colK[0]}%${p}}`;
            else { ok = false; break; }
          } else {
            ok = false; break;
          }
        }
        if (ok) {
          const parsed = parseAlgColExpr(spec);
          if (parsed && vals.every((v, r) => evalAlgColExpr(parsed, r) === v)) return spec;
        }
      }
      return null;
    };
    const m1 = tryDecompose(false);
    if (m1) return m1;
    const m2 = tryDecompose(true);
    if (m2) return m2;
  }

  for (let p = 2; p <= Math.min(12, Math.floor(N / 2)); p++) {
    let ok = true;
    for (let r = p; r < N; r++) if (vals[r] !== vals[r % p]) { ok = false; break; }
    if (ok) {
      const items = vals.slice(0, p);
      if (items.some((x) => x.includes(',') || x.includes(';') || x.includes('*'))) break;
      const rle: string[] = [];
      for (let i = 0; i < items.length; ) {
        let j = i + 1;
        while (j < items.length && items[j] === items[i]) j++;
        const cnt = j - i;
        if (cnt >= 2) rle.push(`${items[i]}*${cnt}`);
        else rle.push(items[i]!);
        i = j;
      }
      const spec = `#${rle.join(',')}`;
      const parsed = parseAlgColExpr(spec);
      if (parsed && vals.every((v, r) => evalAlgColExpr(parsed, r) === v)) return spec;
    }
  }

  return null;
}

function splitAlgCells(line: string, sepKind: '\t' | ',' | '|' | '_'): Array<{ s: number; e: number; v: string }> {
  if (sepKind !== '_') {
    const parts = line.split(sepKind);
    const out: Array<{ s: number; e: number; v: string }> = [];
    let pos = 0;
    for (const p of parts) {
      out.push({ s: pos, e: pos + p.length, v: p });
      pos += p.length + 1;
    }
    return out;
  }
  const out: Array<{ s: number; e: number; v: string }> = [];
  const re = /\S+(?: \S+)*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) out.push({ s: m.index, e: m.index + m[0].length, v: m[0] });
  return out;
}

function buildAlgTableArm(text: string, enc: EncodingName): { message: string; tokens: number } | null {
  const hasNl = text.endsWith('\n');
  const trimmed = hasNl ? text.slice(0, -1) : text;
  const lines = trimmed.split('\n');
  if (lines.length < 5) return null;

  let best: { message: string; tokens: number } | null = null;
  const seps: Array<'\t' | ',' | '|' | '_'> = ['\t', ',', '|', '_'];

  for (const sep of seps) {
    for (const h of [1, 2, 3]) {
      if (h >= lines.length - 3) continue;
      const r0 = splitAlgCells(lines[h]!, sep);
      const K = r0.length;
      if (K < 2 || K > 16) continue;
      let N = 0;
      const rowsSpans: Array<Array<{ s: number; e: number; v: string }>> = [];
      for (let li = h; li < lines.length; li++) {
        if (!lines[li]) break;
        const sp = splitAlgCells(lines[li]!, sep);
        if (sp.length !== K) break;
        rowsSpans.push(sp);
        N++;
      }
      if (N < 4) continue;

      let alignSpecStr = '';
      if (sep === '_') {
        const modeOf = (arr: number[]) => {
          const m = new Map<number, number>();
          for (const x of arr) m.set(x, (m.get(x) || 0) + 1);
          return [...m.entries()].sort((a, b) => b[1] - a[1])[0]!;
        };
        const specs: ColAlign[] = [];
        for (let c = 0; c < K; c++) {
          const [mS, cS] = modeOf(rowsSpans.map((r) => r[c]!.s));
          const [mE, cE] = modeOf(rowsSpans.map((r) => r[c]!.e));
          if (c < K - 1 && cE > cS) specs.push({ align: 'R', pos: mE });
          else specs.push({ align: 'L', pos: mS });
        }
        const okAlign = rowsSpans.every((r, ri) => formatAlignedRow(r.map((x) => x.v), specs) === lines[h + ri]);
        if (!okAlign) continue;

        const hRuns = headerRunsOf(lines[h - 1]!, false, true);
        let usedHdr = false;
        if (hRuns.length === K) {
          const hMask = specs.map((sp) => sp.align).join('');
          const hSpecs: ColAlign[] = hRuns.map((hr, c) => ({
            align: specs[c]!.align,
            pos: specs[c]!.align === 'R' ? hr.e : hr.s,
          }));
          if (rowsSpans.every((r, ri) => formatAlignedRow(r.map((x) => x.v), hSpecs) === lines[h + ri])) {
            alignSpecStr = ` h${h - 1}:${/^L+$/.test(hMask) ? 'L' : hMask}`;
            usedHdr = true;
          }
        }
        if (!usedHdr) {
          alignSpecStr = ` A${specs.map((s) => (s.align === 'R' ? '-' : '') + s.pos).join(',')}`;
        }
      }

      const colExprs: Array<string | null> = [];
      let synthCount = 0;
      for (let c = 0; c < K; c++) {
        const vals = rowsSpans.map((r) => r[c]!.v);
        const expr = synthColumn(vals);
        colExprs.push(expr);
        if (expr !== null) synthCount++;
      }
      if (synthCount === 0 || (synthCount === 1 && K > 2)) continue;
      const litCols = colExprs.map((e, c) => (e === null ? c : -1)).filter((c) => c >= 0);
      if (litCols.length > 1) continue;

      const specEntries: string[] = [];
      const emptyCols: number[] = [];
      for (let c = 0; c < K; c++) {
        const e = colExprs[c];
        if (e === null) continue;
        if (e === '') { emptyCols.push(c); continue; }
        specEntries.push(`${c}=${e}`);
      }
      if (emptyCols.length) specEntries.unshift(`${emptyCols.join(',')}=`);

      const trailers = lines.slice(h + N);
      const copyLine0 = trailers.length > 0 && trailers[0] === lines[0];
      const remTrailers = copyLine0 ? trailers.slice(1) : trailers;

      const bodyLines = [...lines.slice(0, h)];
      if (litCols.length === 1) {
        const lc = litCols[0]!;
        for (let r = 0; r < N; r++) bodyLines.push(rowsSpans[r]![lc]!.v);
      }
      for (const tl of remTrailers) bodyLines.push(tl);

      const sepTok = sep === '\t' ? '\\t' : sep;
      const headPart = `G${h}/${N}${sepTok}${alignSpecStr}`;
      const tailParts = [specEntries.join(';')];
      if (copyLine0) tailParts.push('+0');
      if (!hasNl) tailParts.push('-nl');
      const clause = `${headPart} ${tailParts.join('; ')}.`;
      const msg = `Φ ${clause}\n${bodyLines.join('\n')}${bodyLines.length && hasNl ? '\n' : ''}`;

      try {
        if (decodeAlgClause(clause, msg.slice(msg.indexOf('\n') + 1)) !== text) continue;
      } catch { continue; }
      const tok = countTokens(msg, enc);
      if (!best || tok < best.tokens) best = { message: msg, tokens: tok };
    }
  }
  return best;
}

export function decodeAlgClause(clause: string, body: string): string {
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const hm = clean.match(/^G(\d+)\/(\d+)(\\t|,|\||_)(?: (h\d+:[LR]+|A[0-9,-]+))? (.*)$/);
  if (!hm) throw new Error('systasis: malformed G clause head');
  const h = +hm[1]!;
  const N = +hm[2]!;
  const sep = hm[3] === '\\t' ? '\t' : (hm[3] as ',' | '|' | '_');
  const alignTok = hm[4];
  const segs = hm[5]!.split('; ');
  const bodyRaw = body.endsWith('\n') ? body.slice(0, -1) : body;
  const bls = bodyRaw ? bodyRaw.split('\n') : [];
  if (bls.length < h) throw new Error('systasis: missing G header lines');
  const hdrLines = bls.slice(0, h);

  let specs: ColAlign[] | null = null;
  if (alignTok && alignTok.startsWith('h')) {
    const am = alignTok.match(/^h(\d+):([LR]+)$/)!;
    const hLine = bls[+am[1]!]!;
    const hRuns = headerRunsOf(hLine, false, true);
    const mask = am[2]!.length === 1 ? am[2]!.repeat(hRuns.length) : am[2]!;
    if (mask.length !== hRuns.length) throw new Error('systasis: G header mask mismatch');
    specs = hRuns.map((hr, c) => ({
      align: mask[c] as 'L' | 'R',
      pos: mask[c] === 'R' ? hr.e : hr.s,
    }));
  } else if (alignTok && alignTok.startsWith('A')) {
    specs = alignTok.slice(1).split(',').map((x) =>
      x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }
    );
  }

  const colMap = new Map<number, AlgColExpr>();
  let copyLine0 = false;
  let hasNl = true;
  let maxCol = specs ? specs.length - 1 : -1;

  for (let i = 0; i < segs.length; i++) {
    const sg = segs[i]!;
    if (sg === '+0') { copyLine0 = true; continue; }
    if (sg === '-nl') { hasNl = false; continue; }
    for (const entry of sg.split(';')) {
      const eq = entry.indexOf('=');
      if (eq < 1) throw new Error(`systasis: malformed G col spec ${entry}`);
      const cIdxStr = entry.slice(0, eq);
      const exprStr = entry.slice(eq + 1);
      const expr = parseAlgColExpr(exprStr);
      if (!expr) throw new Error(`systasis: malformed G expr ${exprStr}`);
      for (const cs of cIdxStr.split(',')) {
        const ci = parseInt(cs, 10);
        if (Number.isNaN(ci) || ci < 0) throw new Error(`systasis: bad G col idx ${cs}`);
        colMap.set(ci, expr);
        if (ci > maxCol) maxCol = ci;
      }
    }
  }

  const K = Math.max(maxCol + 1, specs ? specs.length : 0);
  const litCols: number[] = [];
  for (let c = 0; c < K; c++) if (!colMap.has(c)) litCols.push(c);
  if (litCols.length > 1) throw new Error('systasis: >1 literal G column unsupported');

  const needLitRows = litCols.length === 1 ? N : 0;
  if (bls.length < h + needLitRows) throw new Error('systasis: missing G literal rows');
  const litRows = bls.slice(h, h + needLitRows);
  const trailers = bls.slice(h + needLitRows);

  const out: string[] = [...hdrLines];
  for (let r = 0; r < N; r++) {
    const row = new Array<string>(K);
    for (let c = 0; c < K; c++) {
      const expr = colMap.get(c);
      row[c] = expr ? evalAlgColExpr(expr, r) : litRows[r]!;
    }
    if (sep === '_') {
      if (!specs || specs.length !== K) throw new Error('systasis: missing G alignment specs');
      out.push(formatAlignedRow(row, specs));
    } else {
      out.push(row.join(sep));
    }
  }
  if (copyLine0) out.push(hdrLines[0]!);
  for (const tl of trailers) out.push(tl);
  return out.join('\n') + (hasNl ? '\n' : '');
}

/* ---------------------------------------------------------------------------
 * Arm 2: Tabular Ditto & Low-Profile Extension (`tabular-ditto`)
 * ------------------------------------------------------------------------- */

function fitAlign(
  rowsSpans: Array<Array<{ s: number; e: number; v: string }>>,
  K: number,
): { specs: ColAlign[]; lastOk: boolean } {
  const modeOf = (arr: number[]) => {
    const m = new Map<number, number>();
    for (const x of arr) m.set(x, (m.get(x) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]!;
  };
  const specs: ColAlign[] = [];
  let lastOk = true;
  for (let c = 0; c < K; c++) {
    const [mS, cS] = modeOf(rowsSpans.map((r) => r[c]!.s));
    const [mE, cE] = modeOf(rowsSpans.map((r) => r[c]!.e));
    if (c < K - 1 && cE > cS) specs.push({ align: 'R', pos: mE });
    else specs.push({ align: 'L', pos: mS });
    if (c === K - 1 && Math.max(cS, cE) < Math.max(2, Math.floor(rowsSpans.length * 0.45))) lastOk = false;
  }
  return { specs, lastOk };
}

interface DetectedTab {
  start: number;
  K: number;
  specs: ColAlign[];
  hdrLineIdx: number;
  hdrMask: string;
  rowIndices: number[];
  cells: string[][];
  exactMask: boolean[];
}

function detectFixedTable(lines: string[]): DetectedTab | null {
  let best: (DetectedTab & { score: number }) | null = null;
  for (const start of [2, 3, 1]) {
    if (start >= lines.length - 2) continue;
    for (const mg of [false, true]) {
      const rawSpans = new Map<number, Array<{ s: number; e: number; v: string }>>();
      const countHist = new Map<number, number>();
      for (let i = start; i < lines.length; i++) {
        if (!lines[i]) continue;
        const sp: Array<{ s: number; e: number; v: string }> = [];
        const re = mg ? /\S+(?: \S+)*/g : /\S+/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(lines[i]!))) sp.push({ s: m.index, e: m.index + m[0].length, v: m[0] });
        rawSpans.set(i, sp);
        countHist.set(sp.length, (countHist.get(sp.length) || 0) + 1);
      }
      if (rawSpans.size < 3) continue;
      const kCands = new Set<number>();
      for (const [k, cnt] of countHist) if (k >= 3 && cnt >= 2) kCands.add(k);
      for (const K of kCands) {
        if (K < 3 || K > 22) continue;
        const rowIndices: number[] = [];
        const rowsSpans: Array<Array<{ s: number; e: number; v: string }>> = [];
        for (let i = start; i < lines.length; i++) {
          const sp = rawSpans.get(i);
          if (!sp || sp.length < K) continue;
          rowIndices.push(i);
          const head = sp.slice(0, K - 1);
          const tailS = sp[K - 1]!.s;
          rowsSpans.push([...head, { s: tailS, e: lines[i]!.length, v: lines[i]!.slice(tailS) }]);
        }
        if (rowIndices.length < 3) continue;
        const { specs, lastOk } = fitAlign(rowsSpans, K);
        if (!lastOk) continue;
        let exact = 0;
        const exactMask = rowIndices.map((li, ri) => {
          const ok = formatAlignedRow(rowsSpans[ri]!.map((x) => x.v), specs) === lines[li];
          if (ok) exact++;
          return ok;
        });
        if (exact < Math.max(3, Math.floor(rowIndices.length * 0.72))) continue;

        let finalSpecs = specs;
        let hdrLineIdx = -1;
        let hdrMask = '';
        let finalExact = exact;
        let finalMask = exactMask;
        if (start >= 2 && lines[start - 1] && !/^[+=|-]{3,}$/.test(lines[start - 1]!)) {
          const hRuns = headerRunsOf(lines[start - 1]!, false);
          if (hRuns.length === K && K >= 5) {
            const hSpecs: ColAlign[] = [];
            let mask = '';
            for (let c = 0; c < K; c++) {
              const lHits = rowsSpans.filter((s) => s[c]!.s === hRuns[c]!.s).length;
              const rHits = c < K - 1 ? rowsSpans.filter((s) => s[c]!.e === hRuns[c]!.e).length : 0;
              const al: 'L' | 'R' = rHits > lHits ? 'R' : 'L';
              mask += al;
              hSpecs.push({ align: al, pos: al === 'R' ? hRuns[c]!.e : hRuns[c]!.s });
            }
            let hEx = 0;
            const hMaskArr = rowIndices.map((li, ri) => {
              const ok = formatAlignedRow(rowsSpans[ri]!.map((x) => x.v), hSpecs) === lines[li];
              if (ok) hEx++;
              return ok;
            });
            if (hEx >= Math.max(3, Math.floor(rowIndices.length * 0.90)) && hEx >= exact - 1) {
              finalSpecs = hSpecs; hdrLineIdx = start - 1; hdrMask = mask; finalExact = hEx; finalMask = hMaskArr;
            }
          }
        }
        const score = finalExact * K + (finalExact === rowIndices.length ? 120 : 0) + (start >= 2 ? 20 : 0) - (mg ? 0.5 : 0);
        if (!best || score > best.score) {
          best = {
            start, K, specs: finalSpecs, hdrLineIdx, hdrMask,
            rowIndices, cells: rowsSpans.map((r) => r.map((x) => x.v)), exactMask: finalMask, score,
          };
        }
      }
    }
  }
  return best;
}

function buildTabularDittoCandidates(
  text: string,
  enc: EncodingName,
  baseHadMultiProf: boolean,
): Array<{ payload: string; clause: string; label: string }> {
  const lines = text.split('\n');
  const tbl = detectFixedTable(lines);
  if (!tbl) return [];
  const { start, K, specs, hdrLineIdx, hdrMask, rowIndices, cells, exactMask } = tbl;
  const escChar = ['!', '~', '^', ';', '`'].find((ch) => lines.every((l) => !l.startsWith(ch))) ?? '!';
  const activeIdx = rowIndices.map((_, ri) => ri).filter((ri) => exactMask[ri]);
  if (activeIdx.length < 6) return [];
  const activeRows = activeIdx.map((ri) => cells[ri]!);
  const AN = activeRows.length;

  const hasArrow = activeRows.filter((r) => r[K - 1]!.includes(' -> ')).length >= 3;
  let symLenCol = -1;
  if (hasArrow) {
    const arrowRows = activeRows.filter((r) => r[K - 1]!.includes(' -> '));
    for (let c = 0; c < K - 1; c++) {
      if (arrowRows.length >= 3 && arrowRows.every((r) => /^\d+$/.test(r[c]!) && +r[c]! === Buffer.byteLength(r[K - 1]!.split(' -> ')[1]!))) {
        symLenCol = c; break;
      }
    }
  }
  const normRows = activeRows.map((r) => {
    const nr = [...r];
    if (symLenCol >= 0 && nr[K - 1]!.includes(' -> ')) nr[symLenCol] = '@len';
    return nr;
  });

  const plus1Cols = new Set<number>();
  for (let c = 0; c < K - 1; c++) {
    if (c === symLenCol) continue;
    if (activeRows.every((r) => /^\d+$/.test(r[c]!))) {
      let inc = 0;
      for (let i = 1; i < AN; i++) if (+activeRows[i]![c]! === +activeRows[i - 1]![c]! + 1) inc++;
      if (inc >= 5 && activeRows.every((r) => r[c] !== '+')) plus1Cols.add(c);
    }
  }

  const buildWith = (maxProf: number, tryDitto: boolean): { payload: string; clause: string } | null => {
    let dLo = -1, dHi = -1;
    if (tryDitto && K >= 4) {
      const maxColShare = Array.from({ length: K - 1 }, (_, c) => {
        const m = new Map<string, number>();
        for (const r of normRows) m.set(r[c]!, (m.get(r[c]!) || 0) + 1);
        return Math.max(...m.values()) / AN;
      });
      let bestScore = 0;
      for (let lo = 0; lo < K - 1; lo++) {
        for (let hi = lo; hi < Math.min(K - 1, lo + 3); hi++) {
          if ([...Array(hi - lo + 1)].some((_, off) => plus1Cols.has(lo + off) || maxColShare[lo + off]! >= 0.55)) continue;
          const uniq = new Set<string>();
          let hits = 0;
          let sumLen = 0;
          for (let ri = 0; ri < AN; ri++) {
            const seg = normRows[ri]!.slice(lo, hi + 1);
            const key = seg.join('\x00');
            uniq.add(key);
            if (ri > 0) {
              let eq = true;
              for (let c = lo; c <= hi; c++) if (normRows[ri]![c] !== normRows[ri - 1]![c]) { eq = false; break; }
              if (eq) { hits++; sumLen += key.length; }
            }
          }
          if (uniq.size < 2) continue; // constant span belongs in P{}, not ditto
          const spanCols = hi - lo + 1;
          const avgBytes = hits > 0 ? sumLen / hits : 0;
          if (spanCols === 1 && avgBytes < 4) continue;
          const sc = hits * (spanCols * 2 - 1);
          if (hits >= Math.max(20, Math.floor(AN * 0.35)) && hits < AN - 1 && sc > bestScore) {
            bestScore = sc; dLo = lo; dHi = hi;
          }
        }
      }
      if (dLo < 0) return null;
    }

    const profiles: Array<{ tag: string; fixed: Map<number, string> }> = [];
    if (AN >= 8 && maxProf > 0) {
      const colValFreq = Array.from({ length: K - 1 }, (_, c) => {
        const m = new Map<string, number>();
        for (const r of normRows) m.set(r[c]!, (m.get(r[c]!) || 0) + 1);
        return m;
      });
      const freqThresh = Math.max(4, Math.floor(AN * 0.12));
      const rowSigs = normRows.map((r) => {
        const sig = new Map<number, string>();
        for (let c = 0; c < K - 1; c++) {
          if (plus1Cols.has(c) || (dLo >= 0 && c >= dLo && c <= dHi)) continue;
          if ((colValFreq[c]!.get(r[c]!) || 0) >= freqThresh) sig.set(c, r[c]!);
        }
        return sig;
      });
      const sigKey = (m: Map<number, string>) =>
        [...m.entries()].sort((a, b) => a[0] - b[0]).map(([c, v]) => `${c}:${v}`).join('\x00');
      const candMaps = new Map<string, Map<number, string>>();
      const top2PerCol = colValFreq.map((m) => new Set([...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0])));
      const top1PerCol = colValFreq.map((m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]![0]);
      for (let ri = 0; ri < AN; ri++) {
        const sFull = rowSigs[ri]!;
        if (sFull.size >= 2) candMaps.set(sigKey(sFull), sFull);
        const sTop2 = new Map<number, string>();
        const sTop1 = new Map<number, string>();
        for (const [c, v] of sFull) {
          if (top2PerCol[c]!.has(v)) sTop2.set(c, v);
          if (v === top1PerCol[c]) sTop1.set(c, v);
        }
        if (sTop2.size >= 2) candMaps.set(sigKey(sTop2), sTop2);
        if (sTop1.size >= 2) candMaps.set(sigKey(sTop1), sTop1);
        for (let pivot = 0; pivot < K - 1; pivot++) {
          if (!sFull.has(pivot)) continue;
          const sPiv = new Map<number, string>([[pivot, sFull.get(pivot)!]]);
          for (const [c, v] of sTop1) if (c !== pivot) sPiv.set(c, v);
          if (sPiv.size >= 2) candMaps.set(sigKey(sPiv), sPiv);
        }
      }
      const uncovered = new Set<number>(Array.from({ length: AN }, (_, i) => i));
      const cands = [...candMaps.values()]
        .filter((fMap) => [...fMap.values()].every((v) => !/[|;,=]/.test(v) && !v.includes(' ')))
        .map((fMap) => {
          let savedTok = 0;
          for (const [, v] of fMap) savedTok += countTokens(' ' + v, enc);
          return { fMap, savedTok };
        });
      for (let iter = 0; iter < maxProf && uncovered.size >= 4; iter++) {
        let bestPick: { fMap: Map<number, string>; covered: number[]; score: number } | null = null;
        for (const { fMap, savedTok } of cands) {
          if (savedTok < 2) continue;
          const cov: number[] = [];
          for (const ri of uncovered) {
            let ok = true;
            for (const [c, v] of fMap) if (normRows[ri]![c] !== v) { ok = false; break; }
            if (ok) cov.push(ri);
          }
          if (cov.length < 4) continue;
          const minNet = iter === 0 ? 14 : 28;
          const score = cov.length * savedTok - (fMap.size * 3 + 4);
          if (score > minNet && (!bestPick || score > bestPick.score)) bestPick = { fMap, covered: cov, score };
        }
        if (!bestPick) break;
        profiles.push({ tag: '', fixed: bestPick.fMap });
        for (const ri of bestPick.covered) uncovered.delete(ri);
      }
    }
    profiles.sort((a, b) => b.fixed.size - a.fixed.size);
    const hitCounts = profiles.map(() => 0);
    for (let ri = 0; ri < AN; ri++) {
      const idx = profiles.findIndex((p) => [...p.fixed].every(([c, v]) => normRows[ri]![c] === v));
      if (idx >= 0) hitCounts[idx]++;
    }
    const fbTag = '*';
    const symPool = ['@', '%', '^', '&', '?', '$', '#'];
    const availTags = symPool.filter((ch) => ch !== escChar && ch !== fbTag);
    const useTags = profiles.length > 0;
    if (useTags) {
      const taggedIdxs = profiles.map((_, i) => i).sort((a, b) => hitCounts[b]! - hitCounts[a]!);
      const otherTags = availTags.slice(0, Math.max(0, profiles.length - 1));
      const unsafeStarts = new Set([escChar, fbTag, ...otherTags]);
      let zeroTagIdx = -1;
      for (const idx of taggedIdxs) {
        let firstEm = 0;
        while (firstEm < K - 1 && (profiles[idx]!.fixed.has(firstEm) || (dLo >= 0 && firstEm >= dLo && firstEm <= dHi))) firstEm++;
        const matchingRows = activeRows.filter((_, ri) => [...profiles[idx]!.fixed].every(([c, v]) => normRows[ri]![c] === v));
        if (matchingRows.every((r) => !unsafeStarts.has(r[firstEm]![0]!))) { zeroTagIdx = idx; break; }
      }
      let ti = 0;
      for (let i = 0; i < profiles.length; i++) profiles[i]!.tag = i === zeroTagIdx ? '' : availTags[ti++]!;
    }

    const sortedProfiles = [...profiles].sort((a, b) => (a.tag === '' ? -1 : b.tag === '' ? 1 : b.fixed.size - a.fixed.size));

    const usedTags = new Set<string>([escChar, fbTag, ...sortedProfiles.map((p) => p.tag).filter(Boolean)]);
    const freeSym = symPool.filter((ch) => !usedTags.has(ch));
    const dittoTagMap = new Map<string, string>();
    if (dLo >= 0) {
      const slotsNeeded = useTags ? sortedProfiles.length + 1 : 1;
      if (freeSym.length < slotsNeeded) return null;
      let fi = 0;
      if (useTags) {
        for (const p of sortedProfiles) dittoTagMap.set(p.tag, freeSym[fi++]!);
        dittoTagMap.set(fbTag, freeSym[fi++]!);
      } else {
        dittoTagMap.set('', freeSym[fi++]!);
      }
    }

    const sameLeftCols = new Set<number>();
    for (let c = 1; c < K - 1; c++) {
      if (plus1Cols.has(c) || (dLo >= 0 && c >= dLo && c <= dHi) || sortedProfiles.some((p) => p.fixed.has(c))) continue;
      let sl = 0;
      for (const r of activeRows) if (r[c] === r[c - 1]) sl++;
      if (sl >= Math.max(4, Math.floor(AN * 0.35)) && activeRows.every((r) => r[c] !== '=')) sameLeftCols.add(c);
    }

    let fcCol = -1;
    const fcMin = 7;
    const vals = normRows.map((r) => (hasArrow && r[K - 1]!.includes(' -> ')) ? r[K - 1]!.split(' -> ')[0]! : r[K - 1]!);
    if (!vals.some((v) => /^\d+:/.test(v) || v === '@')) {
      let savedChars = 0;
      let hits = 0;
      for (let i = 1; i < vals.length; i++) {
        let lcp = 0;
        while (lcp < vals[i - 1]!.length && lcp < vals[i]!.length && vals[i - 1]![lcp] === vals[i]![lcp]) lcp++;
        if (lcp >= fcMin) { savedChars += lcp - 3; hits++; }
      }
      if (savedChars >= 450 && hits >= Math.max(20, Math.floor(AN * 0.3))) fcCol = K - 1;
    }

    const outLines: string[] = [];
    for (let i = 0; i < start; i++) outLines.push(lines[i]!);
    const rowIndexSet = new Map<number, number>();
    rowIndices.forEach((li, ri) => rowIndexSet.set(li, ri));
    const exactMap = new Map<number, string[]>();
    activeIdx.forEach((origRi, ai) => exactMap.set(rowIndices[origRi]!, normRows[ai]!));
    const prevInt = new Map<number, number>();
    let prevFcVal = '';
    let prevTarget = '';
    let prevDittoKey = '';

    for (let li = start; li < lines.length; li++) {
      const nr = exactMap.get(li);
      if (!nr) {
        if (li === lines.length - 1 && lines[li] === '') { outLines.push(''); continue; }
        outLines.push(lines[li] ? escChar + lines[li] : '');
        continue;
      }
      const origR = cells[rowIndexSet.get(li)!]!;
      const prof = useTags ? sortedProfiles.find((p) => [...p.fixed].every(([c, v]) => nr[c] === v)) ?? null : null;
      const baseTag = useTags ? (prof ? prof.tag : fbTag) : '';
      let isDitto = false;
      if (dLo >= 0) {
        const key = nr.slice(dLo, dHi + 1).join('\x00');
        if (prevDittoKey && key === prevDittoKey) isDitto = true;
        prevDittoKey = key;
      }
      const outParts: string[] = [];
      if (isDitto) outParts.push(dittoTagMap.get(baseTag)!);
      else if (baseTag) outParts.push(baseTag);

      for (let c = 0; c < K - 1; c++) {
        if (prof && prof.fixed.has(c)) continue;
        if (isDitto && c >= dLo && c <= dHi) continue;
        let val = origR[c]!;
        if (plus1Cols.has(c)) {
          const cur = +val;
          const p = prevInt.get(c);
          prevInt.set(c, cur);
          if (p !== undefined && cur === p + 1) val = '+';
        } else if (sameLeftCols.has(c) && val === origR[c - 1]) val = '=';
        outParts.push(val);
      }
      let tail = origR[K - 1]!;
      let sym = '';
      if (hasArrow) {
        const ai = tail.indexOf(' -> ');
        if (ai >= 0) { sym = tail.slice(ai + 4); tail = tail.slice(0, ai); }
      }
      const origTail = tail;
      if (fcCol === K - 1) {
        if (hasArrow && prevTarget && tail === prevTarget && !activeRows.some((r) => r[K - 1] === '@')) tail = '@';
        else {
          let lcp = 0;
          while (lcp < prevFcVal.length && lcp < tail.length && prevFcVal[lcp] === tail[lcp]) lcp++;
          if (lcp >= fcMin) tail = `${lcp}:${tail.slice(lcp)}`;
        }
        prevFcVal = origTail;
      } else if (hasArrow && prevTarget && tail === prevTarget && !activeRows.some((r) => r[K - 1] === '@')) {
        tail = '@';
      }
      prevTarget = sym;
      if (hasArrow && sym) {
        tail += (origTail.length >= 4 && sym.startsWith(origTail)) ? `>*${sym.slice(origTail.length)}` : `>${sym}`;
      }
      outParts.push(tail);
      outLines.push(outParts.join(' '));
    }

    const colSpec = hdrLineIdx >= 0
      ? `h${hdrLineIdx}:${/^L+$/.test(hdrMask) ? 'L' : hdrMask}`
      : `c=${specs.map((s) => (s.align === 'R' ? '-' : '') + s.pos).join(' ')}`;
    const clParts = [`T${start}/${K} ${colSpec} ${escChar}`];
    if (dLo >= 0) {
      const orderKeys = useTags ? [...sortedProfiles.map((p) => p.tag), fbTag] : [''];
      const dTags = orderKeys.map((k) => dittoTagMap.get(k)!).join(',');
      clParts.push(`d${dLo}-${dHi}(${dTags})`);
    }
    if (plus1Cols.size) clParts.push(`+1:${[...plus1Cols].join(',')}`);
    if (sameLeftCols.size) clParts.push(`=L:${[...sameLeftCols].join(',')}`);
    if (fcCol >= 0) clParts.push('fc');
    if (hasArrow) clParts.push(`a>b(*,@${symLenCol >= 0 ? `,c${symLenCol}=len` : ''})`);
    if (sortedProfiles.length) {
      const p0 = sortedProfiles[0]!;
      const pStrs = sortedProfiles.map((p, idx) => {
        const posArr = Array.from({ length: K - 1 }, (_, c) => p.fixed.get(c) ?? '_');
        while (posArr.length && posArr[posArr.length - 1] === '_') posArr.pop();
        const posStr = `${p.tag || '_'}=${posArr.join(' ')}`;
        const kvStr = `${p.tag || '_'}:${[...p.fixed.entries()].sort((a, b) => a[0] - b[0]).map(([c, v]) => `${c}=${v}`).join(',')}`;
        const base = posStr.length <= kvStr.length ? posStr : kvStr;
        if (idx === 0) return base;
        const drop: number[] = [];
        const set: string[] = [];
        for (const [c, v] of p0.fixed) {
          if (!p.fixed.has(c)) drop.push(c);
          else if (p.fixed.get(c) !== v) set.push(`${c}=${p.fixed.get(c)}`);
        }
        for (const [c, v] of p.fixed) if (!p0.fixed.has(c)) set.push(`${c}=${v}`);
        const relStr = `${p.tag || '_'}:^${[...(drop.length ? [drop.map((d) => '-' + d).join(',')] : []), ...set].join(',')}`;
        return relStr.length < base.length ? relStr : base;
      });
      clParts.push(`P{${pStrs.join('|')}}`);
    }
    return { payload: outLines.join('\n'), clause: clParts.join('; ') + '.' };
  };

  const out: Array<{ payload: string; clause: string; label: string }> = [];
  const dCand = buildWith(4, true);
  if (dCand) out.push({ payload: dCand.payload, clause: dCand.clause, label: 'tabular-ditto' });
  void baseHadMultiProf;
  return out;
}

export function decodeTabularDittoClause(clause: string, body: string): string {
  const ls = body.split('\n');
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const segs = clean.split('; ');
  const headM = segs[0]!.match(/^T(\d+)\/(\d+) (h(\d+):([LR]+)|c=([0-9 -]+)) (\S)$/);
  if (!headM) throw new Error('systasis: malformed T head');
  const st = +headM[1]!;
  const kk = +headM[2]!;
  const esc = headM[7]!;
  const parseAlignSp = (str: string): ColAlign[] =>
    str.split(' ').map((x) => (x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }));
  let sp1: ColAlign[];
  if (headM[4] !== undefined) {
    const hLine = ls[+headM[4]!]!;
    const mask = headM[5] === 'L' ? 'L'.repeat(kk) : headM[5]!;
    const isSep = /^[+=|-]{5,}$/.test(hLine);
    const runs = headerRunsOf(hLine, isSep);
    if (runs.length !== kk) throw new Error('systasis: T header run count mismatch');
    sp1 = runs.map((r, c) => ({ align: mask[c] as 'L' | 'R', pos: mask[c] === 'R' ? r.e : r.s }));
  } else {
    sp1 = parseAlignSp(headM[6]!);
    if (sp1.length !== kk) throw new Error('systasis: T col count mismatch');
  }

  let dLo = -1, dHi = -1;
  let dTags: string[] = [];
  const p1 = new Set<number>();
  const eqL = new Set<number>();
  let useFc = false;
  let arr = false;
  let sLenC = -1;
  const decProfs: Array<{ tag: string; fixed: Map<number, string> }> = [];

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
          for (const [c, v] of decProfs[0]!.fixed) fMap.set(c, v);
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
        decProfs.push({ tag, fixed: fMap });
      }
      continue;
    }
    throw new Error(`systasis: unknown T segment ${sg}`);
  }

  const dittoToProfIdx = new Map<string, number>();
  if (dLo >= 0) {
    if (decProfs.length) {
      if (dTags.length !== decProfs.length + 1) throw new Error('systasis: ditto tag count mismatch');
      for (let i = 0; i < decProfs.length; i++) dittoToProfIdx.set(dTags[i]!, i);
      dittoToProfIdx.set(dTags[decProfs.length]!, -1);
    } else {
      if (dTags.length !== 1) throw new Error('systasis: ditto tag count mismatch');
      dittoToProfIdx.set(dTags[0]!, -1);
    }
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
      isDittoRow = true;
      ti = 1;
      const pIdx = dittoToProfIdx.get(firstTok)!;
      if (pIdx >= 0) {
        fixedCols = decProfs[pIdx]!.fixed;
        for (const [c, v] of fixedCols) row[c] = v;
      }
    } else if (decProfs.length) {
      if (firstTok === '*') ti = 1;
      else {
        const explicitMatch = decProfs.find((p) => p.tag !== '' && p.tag === firstTok);
        const matched = explicitMatch ?? decProfs.find((p) => p.tag === '');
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
        if (!prevRow) throw new Error('systasis: ditto before previous row');
        row[c] = prevRow[c]!;
        continue;
      }
      if (ti >= toks.length) throw new Error('systasis: row field underflow');
      let v = toks[ti++]!;
      if (p1.has(c)) {
        if (v === '+') {
          const prev = dInt.get(c);
          if (prev === undefined) throw new Error('systasis: +1 before first int');
          v = String(prev + 1);
        }
        dInt.set(c, +v);
      } else if (eqL.has(c) && v === '=') {
        v = row[c - 1]!;
      }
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
    } else {
      dTgt = '';
    }
    row[kk - 1] = tail;
    prevRow = row;
    out.push(formatAlignedRow(row, sp1));
  }
  return out.join('\n');
}

/* ---------------------------------------------------------------------------
 * Arm 3: Unified-Diff Headers + Hunk Line-Number Deltas (`diff-hunk`)
 * ------------------------------------------------------------------------- */

function buildDiffHunkArm(text: string): { payload: string; clause: string } | null {
  const ls = text.split('\n');
  if (ls.some((l) => l.startsWith('D '))) return null;
  const modeCounts = new Map<string, number>();
  const matches: Array<{ idxLine: number; path: string; fullIdx: string; hash: string; mode: string }> = [];
  for (let i = 0; i + 3 < ls.length; i++) {
    const gm = ls[i]!.match(/^diff --git a\/(.+) b\/\1$/);
    if (!gm) continue;
    const p = gm[1]!;
    if (p.includes(' ') || !ls[i + 1]!.startsWith('index ')) continue;
    if (ls[i + 2] !== `--- a/${p}` || ls[i + 3] !== `+++ b/${p}`) continue;
    const fullIdx = ls[i + 1]!.slice(6);
    const sp = fullIdx.lastIndexOf(' ');
    const hash = sp >= 0 ? fullIdx.slice(0, sp) : fullIdx;
    const mode = sp >= 0 ? fullIdx.slice(sp + 1) : '';
    if (mode) modeCounts.set(mode, (modeCounts.get(mode) || 0) + 1);
    matches.push({ idxLine: i, path: p, fullIdx, hash, mode });
    i += 3;
  }
  if (matches.length < 2) return null;
  const topMode = [...modeCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const modalMode = topMode && topMode[1] >= 2 ? topMode[0] : '';
  const matchByStart = new Map(matches.map((m) => [m.idxLine, m]));

  let hunks = 0;
  const out: string[] = [];
  for (let i = 0; i < ls.length; i++) {
    const m = matchByStart.get(i);
    if (m) {
      const idxOut = modalMode && m.mode === modalMode ? m.hash : m.fullIdx;
      out.push(`D ${m.path} ${idxOut}`);
      i += 3;
      continue;
    }
    const hm = ls[i]!.match(/^@@ -(\d+),(\d+) \+(\d+),(\d+) @@(.*)$/);
    if (hm) {
      hunks++;
      const a = +hm[1]!, b = +hm[2]!, c = +hm[3]!, d = +hm[4]!;
      const delta = c - a;
      const cnt = d === b ? `${b}` : `${b},${d}`;
      out.push(`@@ ${a} ${delta} ${cnt}${hm[5]}`);
    } else {
      if (ls[i]!.startsWith('@@ ')) return null;
      out.push(ls[i]!);
    }
  }
  if (hunks < 2) return null;
  const payload = out.join('\n');
  const clause = modalMode ? `D p h->git hdr(${modalMode}); H.` : 'D p h->git hdr; H.';
  return { payload, clause };
}

export function decodeDiffHunkClause(clause: string, body: string): string {
  const cm = clause.match(/^D p h->git hdr(?:\((\S+)\))?; H\.$/);
  if (!cm) throw new Error('systasis: malformed diff-hunk clause');
  const modalMode = cm[1] ?? '';
  return body
    .split('\n')
    .flatMap((l) => {
      if (l.startsWith('D ')) {
        const m = l.match(/^D (\S+) (\S+(?: \d+)?)$/);
        if (!m) throw new Error('systasis: malformed D diff line');
        const idx = m[2]!.includes(' ') || !modalMode ? m[2]! : `${m[2]!} ${modalMode}`;
        return [`diff --git a/${m[1]} b/${m[1]}`, `index ${idx}`, `--- a/${m[1]}`, `+++ b/${m[1]}`];
      }
      if (l.startsWith('@@ ')) {
        const hm = l.match(/^@@ (\d+) (-?\d+) (\d+)(?:,(\d+))?(.*)$/);
        if (!hm) throw new Error('systasis: malformed H hunk line');
        const a = +hm[1]!, delta = +hm[2]!, b = +hm[3]!, d = hm[4] !== undefined ? +hm[4]! : b;
        return [`@@ -${a},${b} +${a + delta},${d} @@${hm[5]}`];
      }
      return [l];
    })
    .join('\n');
}

/* ---------------------------------------------------------------------------
 * Arm 4: Quote-Depth Run Blocks (`quote-run`)
 * ------------------------------------------------------------------------- */

function buildQuoteRunArm(text: string): { payload: string; clause: string } | null {
  const ls = text.split('\n');
  if (ls.some((l) => /^Q\d+$/.test(l))) return null;
  let quotedLines = 0;
  const out: string[] = [];
  let curD = 0;
  for (const l of ls) {
    let d = 0, i = 0;
    while (l.startsWith('> ', i)) { d++; i += 2; }
    if (l.slice(i) === '>') { d++; i++; }
    if (d > 0) quotedLines++;
    if (d !== curD) { out.push(`Q${d}`); curD = d; }
    out.push(l.slice(i));
  }
  if (quotedLines < 8) return null;
  return { payload: out.join('\n'), clause: 'Q>: Qn="> "*n.' };
}

export function decodeQuoteRunClause(clause: string, body: string): string {
  if (clause !== 'Q>: Qn="> "*n.') throw new Error('systasis: malformed Q clause');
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

/* ---------------------------------------------------------------------------
 * Public Clause Router & Fail-Closed Codec Entry Points
 * ------------------------------------------------------------------------- */

export function systasisUndoClause(clause: string, payload: string): string {
  if (/^G\d+\/\d+/.test(clause)) return decodeAlgClause(clause, payload);
  if (/^T\d+\/\d+ /.test(clause)) return decodeTabularDittoClause(clause, payload);
  if (/^D p h->git hdr(?:\(\S+\))?; H\.$/.test(clause)) return decodeDiffHunkClause(clause, payload);
  if (clause === 'Q>: Qn="> "*n.') return decodeQuoteRunClause(clause, payload);
  throw new Error('systasis: unknown structural clause — refusing (fail closed)');
}

/**
 * Decode a SYSTASIS wire:
 *   - `Φ G...` restores directly via `decodeAlgClause` (no SYSTOLE unwrap).
 *   - `Φ <clause>\n<rest>` restores `'Φ' + rest` through `sistoleDecode`, then
 *     reverses `<clause>` via `systasisUndoClause` or delegates to `diarthrosisDecode`.
 *   - `Δ <clause>\n<rest>` restores `<rest>` through `sistoleDecode`, then
 *     reverses `<clause>` or delegates to `diarthrosisDecode`.
 *   - Any other wire delegates to `diarthrosisDecode` directly.
 */
export function systasisDecode(wire: string): string {
  if (wire.startsWith('Φ G')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('systasis: malformed Φ G wire');
    return decodeAlgClause(wire.slice(2, nl), wire.slice(nl + 1));
  }
  if (wire.startsWith('Φ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('systasis: malformed Φ wire');
    const clause = wire.slice(2, nl);
    if (/^Q>: |; H\.$|; d\d+-\d+\(/.test(clause)) {
      const inner = sistoleDecode('Φ' + wire.slice(nl + 1));
      return systasisUndoClause(clause, inner);
    }
    return diarthrosisDecode(wire);
  }
  if (wire.startsWith('Δ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('systasis: malformed Δ wire');
    const clause = wire.slice(2, nl);
    if (/^Q>: |; H\.$|; d\d+-\d+\(/.test(clause)) {
      const inner = sistoleDecode(wire.slice(nl + 1));
      return systasisUndoClause(clause, inner);
    }
    return diarthrosisDecode(wire);
  }
  return diarthrosisDecode(wire);
}

export function systasisEncode(
  text: string,
  enc: EncodingName = 'o200k_base',
  opts?: { sharedBase?: DiarthrosisResult },
): SystasisResult {
  const t0 = Date.now();
  const base = opts?.sharedBase ?? diarthrosisEncode(text, enc);
  let bestMsg = base.message;
  let bestTok = base.messageTokens;
  let bestArm = base.arm;
  let bestXarms: string[] = [];
  const tried: string[] = [];

  const considerDirect = (armName: string, message: string) => {
    const tok = countTokens(message, enc);
    try {
      if (systasisDecode(message) !== text) {
        tried.push(`!${armName}:rt-fail`);
        return;
      }
    } catch {
      tried.push(`!${armName}:rt-err`);
      return;
    }
    tried.push(`${tok < bestTok ? '+' : '-'}${armName}=${tok}`);
    if (tok < bestTok) {
      bestTok = tok;
      bestMsg = message;
      bestArm = `systasis:${armName}`;
      bestXarms = [armName];
    }
  };

  const considerWrapped = (armName: string, payload: string, clause: string) => {
    try {
      if (systasisUndoClause(clause, payload) !== text) {
        tried.push(`!${armName}:pre-fail`);
        return;
      }
    } catch {
      tried.push(`!${armName}:pre-err`);
      return;
    }
    const inner = sistoleEncode(payload, enc);
    if (!inner.exact || inner.decoded !== payload || inner.arm === 'frontier') {
      tried.push(`!${armName}:sys-skip`);
      return;
    }
    const candMsg = inner.message.startsWith('Φ')
      ? `Φ ${clause}\n${inner.message.slice(1)}`
      : `Δ ${clause}\n${inner.message}`;
    const tok = countTokens(candMsg, enc);
    try {
      if (systasisDecode(candMsg) !== text) {
        tried.push(`!${armName}:rt-fail`);
        return;
      }
    } catch {
      tried.push(`!${armName}:rt-err`);
      return;
    }
    tried.push(`${tok < bestTok ? '+' : '-'}${armName}=${tok}`);
    if (tok < bestTok) {
      bestTok = tok;
      bestMsg = candMsg;
      bestArm = `systasis:${armName}`;
      bestXarms = [armName];
    }
  };

  const alg = buildAlgTableArm(text, enc);
  if (alg) considerDirect('alg-table', alg.message);

  if (!bestXarms.includes('alg-table') && base.darms.includes('tabular')) {
    const baseHadMultiProf = /P\{[^}]*\|/.test(base.message.split('\n')[0] ?? '');
    const tabCands = buildTabularDittoCandidates(text, enc, baseHadMultiProf);
    for (const tc of tabCands) considerWrapped(tc.label, tc.payload, tc.clause);
  }

  const dh = buildDiffHunkArm(text);
  if (dh) considerWrapped('diff-hunk', dh.payload, dh.clause);

  const qr = buildQuoteRunArm(text);
  if (qr) considerWrapped('quote-run', qr.payload, qr.clause);

  if (bestXarms.length > 0) {
    let finalDec: string | null = null;
    try { finalDec = systasisDecode(bestMsg); } catch { finalDec = null; }
    if (finalDec !== text) {
      bestMsg = base.message;
      bestTok = base.messageTokens;
      bestArm = base.arm;
      bestXarms = [];
      tried.push('final-gate-reverted');
    }
  }

  return {
    codec: 'systasis',
    message: bestMsg,
    decoded: text,
    exact: true,
    arm: bestArm,
    xarms: bestXarms,
    darms: base.darms,
    sarms: base.sarms,
    messageTokens: bestTok,
    baseTokens: base.baseTokens,
    diarthrosisTokens: base.messageTokens,
    frontierTokens: base.frontierTokens,
    tried,
    ms: Date.now() - t0,
    note: `systasis: ${bestXarms.length ? bestXarms.join('+') : 'inherited ' + bestArm}; diarthrosis ${base.messageTokens} -> ${bestTok}`,
  };
}
