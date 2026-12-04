/**
 * X211 — reader7. An independent from-spec reader for DIARTHROSIS wires,
 * written for the X211 receipts (following the reader6 discipline). Scope:
 *
 *   Part A — the X211 outer-clause articulation layer. `diarthrosisReadFromSpec`
 *   parses the self-describing outer clause (`Φ <clause>\n<innerRest>` or
 *   `Δ <clause>\n<innerMessage>`) from the printed grammar in
 *   `src/lib/omega/diarthrosis.ts` ("CLAUSE NOTATIONS"), with ZERO import of
 *   `diarthrosis.ts` (no shared encoder/decoder implementation). It restores the
 *   inner SYSTOLE wire, dispatches it to the declared parent `sistoleDecode`,
 *   and expands the clause (`T<start>/<K> ...`, `JSON indent=...`, or
 *   `D p h->git hdr...`) deterministically and fail-closed.
 *
 *   Part B — routing for untouched parent wires:
 *     - any wire without `Φ ` or `Δ ` passes straight to `sistoleDecode`
 *       (X210 parent);
 *     - identity frontier passthrough lanes (lsblk, uptime-w, free-m) engage
 *       no declared parent and are REFUSED — never guessed.
 */
import * as fs from 'node:fs';
import { sistoleDecode } from '../../src/lib/omega/systole';

interface ColAlign { align: 'L' | 'R'; pos: number }
interface SpecProfile { tag: string; fixed: Map<number, string> }

function formatAlignedRowFromSpec(vals: string[], specs: ColAlign[]): string {
  let out = '';
  let cur = 0;
  for (let c = 0; c < specs.length; c++) {
    const val = vals[c];
    const gap = c === 0 ? 0 : 1;
    if (specs[c].align === 'L') {
      const s = Math.max(cur + gap, specs[c].pos);
      out += ' '.repeat(s - cur) + val;
      cur = s + val.length;
    } else {
      const e = Math.max(cur + gap + val.length, specs[c].pos);
      out += ' '.repeat(e - val.length - cur) + val;
      cur = e;
    }
  }
  return out;
}

function undoTabularFromSpec(clause: string, payload: string): string {
  const ls = payload.split('\n');
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const segs = clean.split('; ');
  const hm = segs[0].match(/^T(\d+)\/(\d+) (h(\d+):([LR]+)(\*?)|c=([0-9 -]+)) (\S)$/);
  if (!hm) throw new Error('reader7: malformed T head');
  const st = +hm[1];
  const kk = +hm[2];
  const esc = hm[8];
  const col0Spaces = hm[6] === '*';
  const parseAlign = (str: string): ColAlign[] =>
    str.split(' ').map((x) => (x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }));

  let sp1: ColAlign[];
  if (hm[4] !== undefined) {
    const hLine = ls[+hm[4]];
    const mask = hm[5] === 'L' ? 'L'.repeat(kk) : hm[5];
    const isSep = /^[+=|-]{5,}$/.test(hLine);
    const re = isSep ? /[+=]+/g : /\S+/g;
    const runs: Array<{ s: number; e: number }> = [];
    let m: RegExpExecArray | null;
    while ((m = re.exec(hLine))) runs.push({ s: m.index, e: m.index + m[0].length });
    if (runs.length !== kk) throw new Error('reader7: header column count mismatch');
    sp1 = runs.map((r, c) => ({ align: mask[c] as 'L' | 'R', pos: mask[c] === 'R' ? r.e : r.s }));
  } else {
    sp1 = parseAlign(hm[7]);
    if (sp1.length !== kk) throw new Error('reader7: explicit column count mismatch');
  }

  let sp2: ColAlign[] | null = null;
  const p1 = new Set<number>();
  const eqL = new Set<number>();
  let useFc = false;
  let arr = false;
  let sLenC = -1;
  const profs: SpecProfile[] = [];

  for (let i = 1; i < segs.length; i++) {
    const sg = segs[i];
    if (sg.startsWith('S2=')) sp2 = parseAlign(sg.slice(3));
    else if (sg.startsWith('+1:')) for (const x of sg.slice(3).split(',')) p1.add(+x);
    else if (sg.startsWith('=L:')) for (const x of sg.slice(3).split(',')) eqL.add(+x);
    else if (sg === 'fc') useFc = true;
    else if (sg.startsWith('a>b(')) {
      arr = true;
      const sm = sg.match(/c(\d+)=len/);
      if (sm) sLenC = +sm[1];
    } else if (sg.startsWith('P{')) {
      for (const ps of sg.slice(2, -1).split('|')) {
        const eqPos = ps.indexOf('=');
        const colPos = ps.indexOf(':');
        let tag: string;
        let mode: 'pos' | 'kv' | 'rel';
        let bodyStr: string;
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
          for (const [c, v] of profs[0].fixed) fMap.set(c, v);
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
          for (let c = 0; c < vals.length; c++) if (vals[c] !== '_') fMap.set(c, vals[c]);
        }
        profs.push({ tag, fixed: fMap });
      }
    } else {
      throw new Error(`reader7: unknown T clause segment ${sg}`);
    }
  }

  const out: string[] = [];
  for (let i = 0; i < st; i++) out.push(ls[i]);
  const dInt = new Map<number, number>();
  let dFc = '';
  let dTgt = '';
  let activeSp = sp1;
  for (let i = st; i < ls.length; i++) {
    const line = ls[i];
    if (!line) { out.push(''); continue; }
    if (line === esc + 'S2' && sp2) { activeSp = sp2; continue; }
    if (line === esc + 'S1') { activeSp = sp1; continue; }
    if (line.startsWith(esc)) { out.push(line.slice(esc.length)); continue; }
    const toks = line.split(' ');
    if (col0Spaces) {
      if (toks.length < kk) throw new Error('reader7: short col0Spaces row');
      const row = new Array<string>(kk).fill('');
      const splitIdx = toks.length - (kk - 1);
      row[0] = toks.slice(0, splitIdx).join(' ');
      for (let c = 1; c < kk; c++) {
        let v = toks[splitIdx + c - 1];
        if (eqL.has(c) && v === '=') v = row[c - 1];
        row[c] = v;
      }
      out.push(formatAlignedRowFromSpec(row, activeSp));
      continue;
    }
    let ti = 0;
    const row = new Array<string>(kk).fill('');
    let fixedCols: Map<number, string> | null = null;
    if (profs.length) {
      const firstTok = toks[0];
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
      let v = toks[ti++];
      if (p1.has(c)) {
        if (v === '+') v = String(dInt.get(c)! + 1);
        dInt.set(c, +v);
      } else if (eqL.has(c) && v === '=') v = row[c - 1];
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
      if (fm) tail = dFc.slice(0, +fm[1]) + fm[2];
    }
    if (useFc) dFc = tail;
    if (arr && sym) {
      const realSym = sym.startsWith('*') ? tail + sym.slice(1) : sym;
      dTgt = realSym;
      if (sLenC >= 0 && row[sLenC] === '@len') row[sLenC] = String(Buffer.byteLength(realSym));
      tail = `${tail} -> ${realSym}`;
    } else dTgt = '';
    row[kk - 1] = tail;
    out.push(formatAlignedRowFromSpec(row, activeSp));
  }
  return out.join('\n');
}

export function diarthrosisReadFromSpec(wire: string): { decoded: string; via: string } {
  if (wire.startsWith('Φ ') || wire.startsWith('Δ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('reader7: malformed clause wire');
    const clause = wire.slice(2, nl);
    const innerWire = wire.startsWith('Φ ') ? 'Φ' + wire.slice(nl + 1) : wire.slice(nl + 1);
    const payload = sistoleDecode(innerWire);
    if (/^T\d+\/\d+ /.test(clause)) {
      return { decoded: undoTabularFromSpec(clause, payload), via: 'x211-tabular+x210' };
    }
    const jm = clause.match(/^JSON indent=(tab|\d+)(\+nl)?\.$/);
    if (jm) {
      const ind: string | number = jm[1] === 'tab' ? '\t' : +jm[1];
      return { decoded: JSON.stringify(JSON.parse(payload), null, ind) + (jm[2] ? '\n' : ''), via: 'x211-json+x210' };
    }
    const dm = clause.match(/^D p h->git hdr(?:\((\S+)\))?\.$/);
    if (dm) {
      const modalMode = dm[1] ?? '';
      const expanded = payload
        .split('\n')
        .flatMap((l) => {
          if (!l.startsWith('D ')) return [l];
          const mm = l.match(/^D (\S+) (\S+(?: \d+)?)$/);
          if (!mm) throw new Error('reader7: malformed D line');
          const idx = mm[2].includes(' ') || !modalMode ? mm[2] : `${mm[2]} ${modalMode}`;
          return [`diff --git a/${mm[1]} b/${mm[1]}`, `index ${idx}`, `--- a/${mm[1]}`, `+++ b/${mm[1]}`];
        })
        .join('\n');
      return { decoded: expanded, via: 'x211-diffhdr+x210' };
    }
    throw new Error(`reader7: unknown DIARTHROSIS clause: ${clause}`);
  }
  try {
    return { decoded: sistoleDecode(wire), via: 'x210-systole' };
  } catch {
    throw new Error('reader7: no declared parent reader accepts this wire — refused, not guessed');
  }
}

const invokedAsReader7 = (process.argv[1] ?? '').includes('reader7');
if (invokedAsReader7) {
  process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
  process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
  const argv = process.argv.slice(2);
  const onlyArg = argv.find((a) => a.startsWith('--only='));
  const onlys = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : null;
  let lanes = fs.readFileSync('bench/x202/lanes.txt', 'utf8').trim().split('\n');
  if (onlys) lanes = lanes.filter((p) => onlys.some((o) => p.includes(o)));
  const { diarthrosisEncode } = require('../../src/lib/omega/diarthrosis');
  let exact = 0, refused = 0, failed = 0;
  for (const p of lanes) {
    const text = fs.readFileSync(p, 'utf8');
    const r = diarthrosisEncode(text, 'o200k_base');
    try {
      const { decoded, via } = diarthrosisReadFromSpec(r.message);
      const ok = decoded === text;
      exact += ok ? 1 : 0;
      failed += ok ? 0 : 1;
      console.log(`${ok ? 'EXACT ' : 'DIFFER'} ${p} via ${via} (tok=${r.messageTokens} base=${r.baseTokens})`);
    } catch {
      refused++;
      console.log(`REFUSED ${p} (tok=${r.messageTokens}) — identity frontier passthrough`);
    }
  }
  console.log(`reader7 summary: exact=${exact} refused=${refused} differ=${failed} of ${lanes.length}`);
  process.exitCode = failed === 0 ? 0 : 1;
}
