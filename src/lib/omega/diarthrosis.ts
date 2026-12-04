/**
 * DIARTHROSIS (X211) — διάρθρωσις, "articulation".
 * =============================================================================
 * X211's new, registered codec. An honest description of what it is and is not:
 *
 *   IS:  (1) the SYSTOLE (X210) encoding of the source as the incumbent base —
 *        every byte the parent ships, including its own fail-closed refusal on
 *        identity frontier passthroughs;
 *        (2) a small set of ZERO-HARDCODING, data-driven structural pre-articu-
 *        lations applied BEFORE SYSTOLE (and decoded AFTER SYSTOLE via a terse,
 *        self-describing outer contract clause spliced onto the wire head):
 *          - Arm T (`tabular`): detects fixed-width aligned tables (`K >= 3`,
 *            including printf-overflow rows and header-derived `L/R` masks or
 *            header-sliced left columns), mines frequent column-value row
 *            profiles `P{...}` purely by frequency clustering, discovers pure
 *            functional dependencies (`+1` monotonic integers, `=L` identical
 *            left column, arrow RHS byte-length `c=len`, and high-volume prefix
 *            front-coding `fc`), encodes clean unpadded rows through SYSTOLE,
 *            and attaches a compact self-contained reconstruction clause;
 *          - Arm J (`json-indent`): detects canonical indented JSON whose
 *            auto-detected indent step (`2`, `4`, `tab`, …) and optional
 *            trailing newline reproduce the source byte for byte, packs the
 *            compact `JSON.stringify` body through SYSTOLE, and splices
 *            `JSON indent=<step>[+nl].`;
 *          - Arm D (`diff-hdr`): detects repeating 4-line git unified-diff
 *            file headers (`>= 2` blocks), auto-learns any modal file mode,
 *            collapses each 4-line block to `D <path> <hash>`, packs through
 *            SYSTOLE, and splices `D p h->git hdr[(<mode>)].`;
 *        (3) a strict double gate: a pre-articulated candidate ships ONLY IF
 *            its complete outer wire (including the spliced clause) measures
 *            strictly below the SYSTOLE base on the live tokenizer AND
 *            `diarthrosisDecode(wire) === text` reproduces the exact input
 *            byte for byte. Otherwise the untouched SYSTOLE base ships.
 *
 *   IS NOT: a modification to any parent codec (`tagstack`, `ptychion`,
 *        `kriterion`, `systole` are all untouched), a corpus-tuned lookup table,
 *        or an opaque dictionary. Every rule in the outer clause is self-
 *        contained and human/spec readable; nothing hardcodes file paths,
 *        usernames, modes, permissions, or column names.
 *
 * WIRE ENVELOPE
 * -----------------------------------------------------------------------------
 *   - Primary (`Φ`-headed inner SYSTOLE wire):
 *       `Φ <clause>\n<innerRest>`
 *     where `innerRest` is `inner.message.slice(1)` (`§...`). Because every X210
 *     `Φ`-wire begins with `Φ§` (never `Φ `), the two envelopes are prefix-
 *     disjoint; restoring `'Φ' + innerRest` feeds straight into `sistoleDecode`.
 *   - Fallback (non-`Φ` inner SYSTOLE wire that still passes `sistoleDecode`):
 *       `Δ <clause>\n<innerMessage>`
 *     prefix-exclusive with all X210 glyphs (`Φ, Ψ, Θ, Λ, Σ, Ω, Π`).
 *   - Untouched base wires pass through unmodified (`diarthrosisDecode`
 *     delegates directly to `sistoleDecode`).
 *
 * CLAUSE NOTATIONS (self-describing, verified by `bench/x211/reader7.ts`)
 * -----------------------------------------------------------------------------
 *   - `T<start>/<K> <colSpec> <esc>[; S2=<aligns>][; +1:<cols>][; =L:<cols>][; fc][; a>b(*,@[,c<idx>=len])][; P{<profiles>}].`
 *     where `<colSpec>` is `h<hdrLine>:<mask>[*]` (L/R alignment learned from
 *     header/separator line `hdrLine`; `*` = slice col 0 up to col 1 start when
 *     col 0 holds internal spaces) or `c=<pos0> <pos1> ...` (`-pos` = right-
 *     aligned end, `+pos` = left-aligned start); `<esc>` marks literal lines
 *     and `S1`/`S2` alignment switches; `P{p0|p1|...}` gives row profiles
 *     (empty tag `_` omits tag on row; explicit 1-char tag precedes row; `*` =
 *     no profile; `^` inherits base profile `p0` with `-c` drops & `c=v` sets).
 *   - `JSON indent=<N|tab>[+nl].`
 *   - `D p h->git hdr[(<mode>)].`
 * =============================================================================
 */

import { countTokens, type EncodingName } from './bpe';
import { sistoleEncode, sistoleDecode } from './systole';

export interface DiarthrosisResult {
  codec: 'diarthrosis';
  message: string;
  decoded: string;
  exact: boolean;
  /** Inherited SYSTOLE arm (when abstaining) or `diarthrosis:<arm>` when applied. */
  arm: string;
  /** Which X211 structural arm won (`tabular` | `json-indent` | `diff-hdr`), or empty. */
  darms: string[];
  /** Inherited X210 S-arms on the base (or inner) SYSTOLE pass. */
  sarms: string[];
  messageTokens: number;
  /** The X210 (SYSTOLE) complete-message token count on the raw source. */
  baseTokens: number;
  frontierTokens: number;
  tried: string[];
  ms: number;
  note: string;
}

export const DIARTHROSIS_ARMS = ['tabular', 'json-indent', 'diff-hdr'] as const;

/* ---------------------------------------------------------------------------
 * Arm 1: General Fixed-Width / Printf-Overflow Table Articulation (`tabular`)
 * ------------------------------------------------------------------------- */

interface ColAlign { align: 'L' | 'R'; pos: number }

function formatAlignedRow(vals: string[], specs: ColAlign[]): string {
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

function fitAlign(
  rowsSpans: Array<Array<{ s: number; e: number; v: string }>>,
  K: number,
): { specs: ColAlign[]; lastOk: boolean } {
  const modeOf = (arr: number[]) => {
    const m = new Map<number, number>();
    for (const x of arr) m.set(x, (m.get(x) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0];
  };
  const specs: ColAlign[] = [];
  let lastOk = true;
  for (let c = 0; c < K; c++) {
    const [mS, cS] = modeOf(rowsSpans.map((r) => r[c].s));
    const [mE, cE] = modeOf(rowsSpans.map((r) => r[c].e));
    if (c < K - 1 && cE > cS) specs.push({ align: 'R', pos: mE });
    else specs.push({ align: 'L', pos: mS });
    if (c === K - 1 && Math.max(cS, cE) < Math.max(2, Math.floor(rowsSpans.length * 0.45))) {
      lastOk = false;
    }
  }
  return { specs, lastOk };
}

function splitRowSpans(
  line: string,
  K: number,
  mg: boolean,
): Array<{ s: number; e: number; v: string }> | null {
  const sp: Array<{ s: number; e: number; v: string }> = [];
  const re = mg ? /\S+(?: \S+)*/g : /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) sp.push({ s: m.index, e: m.index + m[0].length, v: m[0] });
  if (sp.length < K) return null;
  const tailS = sp[K - 1].s;
  return [...sp.slice(0, K - 1), { s: tailS, e: line.length, v: line.slice(tailS) }];
}

function headerRunsOf(line: string, isSep: boolean): Array<{ s: number; e: number }> {
  const runs: Array<{ s: number; e: number }> = [];
  const re = isSep ? /[+=]+/g : /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) runs.push({ s: m.index, e: m.index + m[0].length });
  return runs;
}

interface DetectedTable {
  start: number;
  K: number;
  specs: ColAlign[];
  hdrLineIdx: number;
  hdrMask: string;
  col0Spaces: boolean;
  rowIndices: number[];
  cells: string[][];
  exactMask: boolean[];
}

function tryHeaderAlign(
  lines: string[],
  start: number,
  K: number,
  rowsSpans: Array<Array<{ s: number; e: number; v: string }>>,
  rowIndices: number[],
): { hdrLineIdx: number; hdrMask: string; specs: ColAlign[]; exactMask: boolean[]; exact: number } | null {
  const cands: Array<{ idx: number; isSep: boolean }> = [];
  if (start >= 2 && lines[start - 1] && /^[+=|-]{5,}$/.test(lines[start - 1])) {
    cands.push({ idx: start - 1, isSep: true });
  }
  if (start >= 2 && lines[start - 1] && !/^[+=|-]{3,}$/.test(lines[start - 1])) {
    cands.push({ idx: start - 1, isSep: false });
  }
  for (const cand of cands) {
    const runs = headerRunsOf(lines[cand.idx], cand.isSep);
    if (runs.length !== K) continue;
    const specs: ColAlign[] = [];
    let mask = '';
    for (let c = 0; c < K; c++) {
      const lHits = rowsSpans.filter((s) => s[c].s === runs[c].s).length;
      const rHits = c < K - 1 ? rowsSpans.filter((s) => s[c].e === runs[c].e).length : 0;
      const al: 'L' | 'R' = rHits > lHits ? 'R' : 'L';
      mask += al;
      specs.push({ align: al, pos: al === 'R' ? runs[c].e : runs[c].s });
    }
    let exact = 0;
    const exactMask = rowIndices.map((li, ri) => {
      const ok = formatAlignedRow(rowsSpans[ri].map((x) => x.v), specs) === lines[li];
      if (ok) exact++;
      return ok;
    });
    if (exact >= Math.max(3, Math.floor(rowIndices.length * 0.90))) {
      return { hdrLineIdx: cand.idx, hdrMask: mask, specs, exactMask, exact };
    }
  }
  return null;
}

/**
 * General header-sliced detection for fixed-offset tables whose first column
 * may contain multi-space tree/indent glyphs (e.g. `findmnt`), while columns
 * `1..K-1` are single-token fields starting at header run offsets.
 */
function tryHeaderSlicedTable(lines: string[]): (DetectedTable & { score: number }) | null {
  let best: (DetectedTable & { score: number }) | null = null;
  for (const start of [2, 3, 1]) {
    if (start < 1 || start >= lines.length - 2) continue;
    const hdrIdx = start - 1;
    const hLine = lines[hdrIdx];
    if (!hLine || /^[+=|-]{3,}$/.test(hLine)) continue;
    const runs = headerRunsOf(hLine, false);
    const K = runs.length;
    if (K < 3 || K > 22) continue;
    const specs: ColAlign[] = runs.map((r) => ({ align: 'L', pos: r.s }));
    const rowIndices: number[] = [];
    const cells: string[][] = [];
    const exactMask: boolean[] = [];
    let exact = 0;
    let col0HasSpaces = false;
    let restClean = true;
    for (let i = start; i < lines.length; i++) {
      const l = lines[i];
      if (!l) continue;
      if (l.length <= runs[K - 1].s) { restClean = false; break; }
      const vals: string[] = [];
      let rowClean = true;
      for (let c = 0; c < K; c++) {
        const s = runs[c].s;
        const e = c + 1 < K ? runs[c + 1].s : l.length;
        if (c > 0 && s > 0 && l[s - 1] !== ' ' && l[s] === ' ') {
          // Field overflowed past column start; fall back to normal token scan
          rowClean = false;
          break;
        }
        const rawCell = c + 1 < K ? l.slice(s, e).trimEnd() : l.slice(s);
        if (!rawCell || (c > 0 && /\s/.test(rawCell))) { rowClean = false; break; }
        if (c === 0 && /\s/.test(rawCell)) col0HasSpaces = true;
        vals.push(rawCell);
      }
      if (!rowClean) { restClean = false; break; }
      rowIndices.push(i);
      cells.push(vals);
      const ok = formatAlignedRow(vals, specs) === l;
      exactMask.push(ok);
      if (ok) exact++;
    }
    if (!restClean || !col0HasSpaces || rowIndices.length < 3 || exact !== rowIndices.length) continue;
    const score = exact * K + 120 + (start >= 2 ? 20 : 0);
    if (!best || score > best.score) {
      best = {
        start,
        K,
        specs,
        hdrLineIdx: hdrIdx,
        hdrMask: 'L'.repeat(K),
        col0Spaces: true,
        rowIndices,
        cells,
        exactMask,
        score,
      };
    }
  }
  return best;
}

function detectTable(lines: string[]): DetectedTable | null {
  let sepAfter = -1;
  for (let i = 0; i < Math.min(8, lines.length); i++) {
    if (/^[|+=-]{3,}/.test(lines[i])) { sepAfter = i + 1; break; }
  }
  const starts = sepAfter > 0 ? [sepAfter] : [2, 3, 1];
  let best: (DetectedTable & { score: number }) | null = tryHeaderSlicedTable(lines);

  for (const start of starts) {
    if (start >= lines.length - 2) continue;
    for (const mg of [false, true]) {
      const rawSpans = new Map<number, Array<{ s: number; e: number; v: string }>>();
      const countHist = new Map<number, number>();
      for (let i = start; i < lines.length; i++) {
        if (!lines[i]) continue;
        const sp: Array<{ s: number; e: number; v: string }> = [];
        const re = mg ? /\S+(?: \S+)*/g : /\S+/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(lines[i]))) sp.push({ s: m.index, e: m.index + m[0].length, v: m[0] });
        rawSpans.set(i, sp);
        countHist.set(sp.length, (countHist.get(sp.length) || 0) + 1);
      }
      if (rawSpans.size < 3) continue;
      const kCands = new Set<number>();
      for (const [k, cnt] of countHist) if (k >= 3 && cnt >= 2) kCands.add(k);
      const ge3 = [...rawSpans.values()].filter((s) => s.length >= 3).map((s) => s.length);
      if (ge3.length >= 3) kCands.add(Math.min(...ge3));
      for (const K of kCands) {
        if (K < 3 || K > 22) continue;
        const rowIndices: number[] = [];
        const rowsSpans: Array<Array<{ s: number; e: number; v: string }>> = [];
        for (let i = start; i < lines.length; i++) {
          const sp = rawSpans.get(i);
          if (!sp || sp.length < K) continue;
          rowIndices.push(i);
          const head = sp.slice(0, K - 1);
          const tailS = sp[K - 1].s;
          rowsSpans.push([...head, { s: tailS, e: lines[i].length, v: lines[i].slice(tailS) }]);
        }
        if (rowIndices.length < 3) continue;
        const { specs, lastOk } = fitAlign(rowsSpans, K);
        if (!lastOk) continue;
        let exact = 0;
        const exactMask = rowIndices.map((li, ri) => {
          const ok = formatAlignedRow(rowsSpans[ri].map((x) => x.v), specs) === lines[li];
          if (ok) exact++;
          return ok;
        });
        if (exact < Math.max(3, Math.floor(rowIndices.length * 0.72))) continue;

        const hdrHit = tryHeaderAlign(lines, start, K, rowsSpans, rowIndices);
        let finalSpecs = specs;
        let hdrLineIdx = -1;
        let hdrMask = '';
        let finalExact = exact;
        let finalMask = exactMask;
        if (hdrHit && hdrHit.exact >= exact - 1 && K >= 5) {
          finalSpecs = hdrHit.specs;
          hdrLineIdx = hdrHit.hdrLineIdx;
          hdrMask = hdrHit.hdrMask;
          finalExact = hdrHit.exact;
          finalMask = hdrHit.exactMask;
        }
        const allOkBonus = finalExact === rowIndices.length ? 120 : 0;
        const headerCleanBonus = start >= 2 ? 20 : 0;
        const score = finalExact * K + allOkBonus + headerCleanBonus - (mg ? 0.5 : 0);
        if (!best || score > best.score) {
          best = {
            start,
            K,
            specs: finalSpecs,
            hdrLineIdx,
            hdrMask,
            col0Spaces: false,
            rowIndices,
            cells: rowsSpans.map((r) => r.map((x) => x.v)),
            exactMask: finalMask,
            score,
          };
        }
      }
    }
  }
  return best;
}

interface ProfileSpec { tag: string; fixed: Map<number, string> }

function buildTabularCandidate(
  lines: string[],
  tbl: DetectedTable,
  maxProfiles: number,
  useSec: boolean,
  enc: EncodingName,
): { payload: string; clause: string; estTok: number } | null {
  const { start, K, specs, hdrLineIdx, hdrMask, col0Spaces, rowIndices, cells, exactMask } = tbl;

  const failIdxs = rowIndices.map((_, ri) => ri).filter((ri) => !exactMask[ri]);
  let secSpecs: ColAlign[] | null = null;
  const secLines = new Set<number>();
  const fullMask = [...exactMask];
  if (useSec && failIdxs.length >= 4 && hdrLineIdx < 0 && !col0Spaces) {
    const tokRows = failIdxs
      .map((ri) => splitRowSpans(lines[rowIndices[ri]], K, false) || splitRowSpans(lines[rowIndices[ri]], K, true)!)
      .filter(Boolean);
    if (tokRows.length >= 4) {
      const { specs: sp2 } = fitAlign(tokRows, K);
      const hitSet = new Set<number>();
      for (const ri of failIdxs) {
        if (formatAlignedRow(cells[ri], sp2) === lines[rowIndices[ri]]) hitSet.add(ri);
      }
      if (hitSet.size >= 4) {
        secSpecs = sp2;
        for (const ri of hitSet) { secLines.add(rowIndices[ri]); fullMask[ri] = true; }
      }
    }
  }

  const escChar = ['!', '~', '^', ';', '`'].find((ch) => lines.every((l) => !l.startsWith(ch))) ?? '!';
  const activeIdx = rowIndices.map((_, ri) => ri).filter((ri) => fullMask[ri]);
  if (activeIdx.length < 3) return null;
  const activeRows = activeIdx.map((ri) => cells[ri]);
  const AN = activeRows.length;

  // 1. Arrow RHS byte-length functional dependency (e.g. symlink target length)
  const hasArrow = !col0Spaces && activeRows.filter((r) => r[K - 1].includes(' -> ')).length >= 3;
  let symLenCol = -1;
  if (hasArrow) {
    const arrowRows = activeRows.filter((r) => r[K - 1].includes(' -> '));
    for (let c = 0; c < K - 1; c++) {
      if (
        arrowRows.length >= 3 &&
        arrowRows.every((r) => /^\d+$/.test(r[c]) && +r[c] === Buffer.byteLength(r[K - 1].split(' -> ')[1]))
      ) {
        symLenCol = c;
        break;
      }
    }
  }
  const normRows = activeRows.map((r) => {
    const nr = [...r];
    if (symLenCol >= 0 && nr[K - 1].includes(' -> ')) nr[symLenCol] = '@len';
    return nr;
  });

  // 2. +1 monotonic integer columns
  const plus1Cols = new Set<number>();
  for (let c = 0; c < K - 1; c++) {
    if (c === symLenCol || (col0Spaces && c === 0)) continue;
    if (activeRows.every((r) => /^\d+$/.test(r[c]))) {
      let inc = 0;
      for (let i = 1; i < AN; i++) if (+activeRows[i][c] === +activeRows[i - 1][c] + 1) inc++;
      if (inc >= 5 && activeRows.every((r) => r[c] !== '+')) plus1Cols.add(c);
    }
  }

  // 3. Frequent-signature row profile clustering
  const profiles: ProfileSpec[] = [];
  if (!col0Spaces && AN >= 8 && maxProfiles > 0) {
    const colValFreq = Array.from({ length: K - 1 }, (_, c) => {
      const m = new Map<string, number>();
      for (const r of normRows) m.set(r[c], (m.get(r[c]) || 0) + 1);
      return m;
    });
    const freqThresh = Math.max(4, Math.floor(AN * 0.12));
    const rowSigs = normRows.map((r) => {
      const sig = new Map<number, string>();
      for (let c = 0; c < K - 1; c++) {
        if (!plus1Cols.has(c) && (colValFreq[c].get(r[c]) || 0) >= freqThresh) sig.set(c, r[c]);
      }
      return sig;
    });
    const sigKey = (m: Map<number, string>) =>
      [...m.entries()].sort((a, b) => a[0] - b[0]).map(([c, v]) => `${c}:${v}`).join('\x00');
    const candMaps = new Map<string, Map<number, string>>();
    const top2PerCol = colValFreq.map((m) => new Set([...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0])));
    const top1PerCol = colValFreq.map((m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0][0]);
    for (let ri = 0; ri < AN; ri++) {
      const sFull = rowSigs[ri];
      if (sFull.size >= 2) candMaps.set(sigKey(sFull), sFull);
      const sTop2 = new Map<number, string>();
      const sTop1 = new Map<number, string>();
      for (const [c, v] of sFull) {
        if (top2PerCol[c].has(v)) sTop2.set(c, v);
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
        let savedTokPerRow = 0;
        for (const [, v] of fMap) savedTokPerRow += countTokens(' ' + v, enc);
        return { fMap, savedTokPerRow };
      });
    for (let iter = 0; iter < maxProfiles && uncovered.size >= 4; iter++) {
      let bestPick: { fMap: Map<number, string>; covered: number[]; score: number } | null = null;
      for (const { fMap, savedTokPerRow } of cands) {
        if (savedTokPerRow < 2) continue;
        const cov: number[] = [];
        for (const ri of uncovered) {
          let ok = true;
          for (const [c, v] of fMap) { if (normRows[ri][c] !== v) { ok = false; break; } }
          if (ok) cov.push(ri);
        }
        if (cov.length < 4) continue;
        const minNet = iter === 0 ? 14 : 28;
        const score = cov.length * savedTokPerRow - (fMap.size * 3 + 4);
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
    const idx = profiles.findIndex((p) => [...p.fixed].every(([c, v]) => normRows[ri][c] === v));
    if (idx >= 0) hitCounts[idx]++;
  }
  const fbTag = '*';
  const symPool = ['@', '%', '^', '&', '?', '$', '#'];
  const availTags = symPool.filter((ch) => ch !== escChar && ch !== fbTag);
  const useTags = profiles.length > 0;
  if (useTags) {
    const taggedIdxs = profiles.map((_, i) => i).sort((a, b) => hitCounts[b] - hitCounts[a]);
    const otherTags = availTags.slice(0, Math.max(0, profiles.length - 1));
    const unsafeStarts = new Set([escChar, fbTag, ...otherTags]);
    let zeroTagIdx = -1;
    for (const idx of taggedIdxs) {
      let firstEm = 0;
      while (firstEm < K - 1 && profiles[idx].fixed.has(firstEm)) firstEm++;
      const matchingRows = activeRows.filter((_, ri) => [...profiles[idx].fixed].every(([c, v]) => normRows[ri][c] === v));
      if (matchingRows.every((r) => !unsafeStarts.has(r[firstEm][0]))) { zeroTagIdx = idx; break; }
    }
    let ti = 0;
    for (let i = 0; i < profiles.length; i++) profiles[i].tag = i === zeroTagIdx ? '' : availTags[ti++];
  }

  // 4. Same-as-left column (`=L`) on remaining unfixed columns (inclusive of K-1 when col0Spaces & K>=4)
  const sameLeftCols = new Set<number>();
  const eqEnd = col0Spaces ? K : K - 1;
  for (let c = 1; c < eqEnd; c++) {
    if (plus1Cols.has(c) || profiles.some((p) => p.fixed.has(c))) continue;
    let sl = 0;
    for (const r of activeRows) if (r[c] === r[c - 1]) sl++;
    if (sl >= Math.max(4, Math.floor(AN * 0.35)) && activeRows.every((r) => r[c] !== '=')) sameLeftCols.add(c);
  }

  // 5. High-volume front-coding on trailing col K-1
  let fcCol = -1;
  const fcMin = 7;
  if (!col0Spaces) {
    const vals = normRows.map((r) => (hasArrow && r[K - 1].includes(' -> ')) ? r[K - 1].split(' -> ')[0] : r[K - 1]);
    if (!vals.some((v) => /^\d+:/.test(v) || v === '@')) {
      let savedChars = 0;
      let hits = 0;
      for (let i = 1; i < vals.length; i++) {
        let lcp = 0;
        while (lcp < vals[i - 1].length && lcp < vals[i].length && vals[i - 1][lcp] === vals[i][lcp]) lcp++;
        if (lcp >= fcMin) { savedChars += lcp - 3; hits++; }
      }
      if (savedChars >= 450 && hits >= Math.max(20, Math.floor(AN * 0.3))) fcCol = K - 1;
    }
  }

  // Emit clean payload
  const outLines: string[] = [];
  for (let i = 0; i < start; i++) outLines.push(lines[i]);
  const rowIndexSet = new Map<number, number>();
  rowIndices.forEach((li, ri) => rowIndexSet.set(li, ri));
  const exactMap = new Map<number, string[]>();
  activeIdx.forEach((origRi, ai) => exactMap.set(rowIndices[origRi], normRows[ai]));
  const prevInt = new Map<number, number>();
  let prevFcVal = '';
  let prevTarget = '';
  let curBlock = 'S1';

  for (let li = start; li < lines.length; li++) {
    const nr = exactMap.get(li);
    if (!nr) {
      if (li === lines.length - 1 && lines[li] === '') { outLines.push(''); continue; }
      outLines.push(lines[li] ? escChar + lines[li] : '');
      continue;
    }
    const want = secSpecs && secLines.has(li) ? 'S2' : 'S1';
    if (secSpecs && want !== curBlock) { outLines.push(escChar + want); curBlock = want; }
    const origR = cells[rowIndexSet.get(li)!];
    const prof = useTags ? profiles.find((p) => [...p.fixed].every(([c, v]) => nr[c] === v)) ?? null : null;
    const outParts: string[] = [];
    if (useTags) {
      if (prof && prof.tag) outParts.push(prof.tag);
      else if (!prof) outParts.push(fbTag);
    }
    for (let c = 0; c < K - 1; c++) {
      if (prof && prof.fixed.has(c)) continue;
      let val = origR[c];
      if (plus1Cols.has(c)) {
        const cur = +val;
        const p = prevInt.get(c);
        prevInt.set(c, cur);
        if (p !== undefined && cur === p + 1) val = '+';
      } else if (sameLeftCols.has(c) && val === origR[c - 1]) val = '=';
      outParts.push(val);
    }
    let tail = origR[K - 1];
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
    } else if (sameLeftCols.has(K - 1) && tail === origR[K - 2]) {
      tail = '=';
    }
    outParts.push(tail);
    outLines.push(outParts.join(' '));
  }
  const payload = outLines.join('\n');

  const colSpec = hdrLineIdx >= 0
    ? `h${hdrLineIdx}:${/^L+$/.test(hdrMask) ? 'L' : hdrMask}${col0Spaces ? '*' : ''}`
    : `c=${specs.map((s) => (s.align === 'R' ? '-' : '') + s.pos).join(' ')}`;
  const clParts = [`T${start}/${K} ${colSpec} ${escChar}`];
  if (secSpecs) clParts.push(`S2=${secSpecs.map((s) => (s.align === 'R' ? '-' : '') + s.pos).join(' ')}`);
  if (plus1Cols.size) clParts.push(`+1:${[...plus1Cols].join(',')}`);
  if (sameLeftCols.size) clParts.push(`=L:${[...sameLeftCols].join(',')}`);
  if (fcCol >= 0) clParts.push('fc');
  if (hasArrow) clParts.push(`a>b(*,@${symLenCol >= 0 ? `,c${symLenCol}=len` : ''})`);
  if (profiles.length) {
    const sorted = [...profiles].sort((a, b) => (a.tag === '' ? -1 : b.tag === '' ? 1 : b.fixed.size - a.fixed.size));
    const p0 = sorted[0];
    const pStrs = sorted.map((p, idx) => {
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
  const clause = clParts.join('; ') + '.';
  const estTok = Math.round(countTokens(payload, enc) * 0.68) + countTokens(clause, enc);
  return { payload, clause, estTok };
}

function buildTabularArm(text: string, enc: EncodingName): { payload: string; clause: string } | null {
  const lines = text.split('\n');
  const tbl = detectTable(lines);
  if (!tbl) return null;
  const c1 = buildTabularCandidate(lines, tbl, 4, true, enc);
  if (!c1) return null;
  const c2 = buildTabularCandidate(lines, tbl, 1, false, enc);
  if (c2 && c2.estTok < c1.estTok) return { payload: c2.payload, clause: c2.clause };
  return { payload: c1.payload, clause: c1.clause };
}

export function decodeTabularClause(clause: string, body: string): string {
  const ls = body.split('\n');
  const clean = clause.endsWith('.') ? clause.slice(0, -1) : clause;
  const segs = clean.split('; ');
  const headM = segs[0].match(/^T(\d+)\/(\d+) (h(\d+):([LR]+)(\*?)|c=([0-9 -]+)) (\S)$/);
  if (!headM) throw new Error('diarthrosis: malformed T clause head');
  const st = +headM[1];
  const kk = +headM[2];
  const esc = headM[8];
  const col0Spaces = headM[6] === '*';
  const parseAlignSp = (str: string): ColAlign[] =>
    str.split(' ').map((x) => (x.startsWith('-') ? { align: 'R', pos: Math.abs(+x) } : { align: 'L', pos: +x }));
  let sp1: ColAlign[];
  if (headM[4] !== undefined) {
    const hIdx = +headM[4];
    if (hIdx < 0 || hIdx >= ls.length) throw new Error('diarthrosis: invalid header line index');
    const hLine = ls[hIdx];
    const mask = headM[5] === 'L' ? 'L'.repeat(kk) : headM[5];
    const isSep = /^[+=|-]{5,}$/.test(hLine);
    const runs = headerRunsOf(hLine, isSep);
    if (runs.length !== kk) throw new Error('diarthrosis: header run count mismatch');
    sp1 = runs.map((r, c) => ({ align: mask[c] as 'L' | 'R', pos: mask[c] === 'R' ? r.e : r.s }));
  } else {
    sp1 = parseAlignSp(headM[7]);
    if (sp1.length !== kk) throw new Error('diarthrosis: col spec count mismatch');
  }

  let sp2: ColAlign[] | null = null;
  const p1 = new Set<number>();
  const eqL = new Set<number>();
  let useFc = false;
  let arr = false;
  let sLenC = -1;
  const decProfs: ProfileSpec[] = [];
  for (let i = 1; i < segs.length; i++) {
    const sg = segs[i];
    if (sg.startsWith('S2=')) {
      sp2 = parseAlignSp(sg.slice(3));
      if (sp2.length !== kk) throw new Error('diarthrosis: S2 spec count mismatch');
    } else if (sg.startsWith('+1:')) for (const x of sg.slice(3).split(',')) p1.add(+x);
    else if (sg.startsWith('=L:')) for (const x of sg.slice(3).split(',')) eqL.add(+x);
    else if (sg === 'fc') useFc = true;
    else if (sg.startsWith('a>b(')) {
      arr = true;
      const sm = sg.match(/c(\d+)=len/);
      if (sm) sLenC = +sm[1];
    } else if (sg.startsWith('P{')) {
      const inner = sg.slice(2, -1);
      for (const ps of inner.split('|')) {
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
          if (!decProfs.length) throw new Error('diarthrosis: missing base profile');
          for (const [c, v] of decProfs[0].fixed) fMap.set(c, v);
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
        decProfs.push({ tag, fixed: fMap });
      }
    } else {
      throw new Error(`diarthrosis: unknown T segment ${sg}`);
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
      if (toks.length < kk) throw new Error('diarthrosis: short col0Spaces row');
      const row = new Array<string>(kk).fill('');
      const splitIdx = toks.length - (kk - 1);
      row[0] = toks.slice(0, splitIdx).join(' ');
      for (let c = 1; c < kk; c++) {
        let v = toks[splitIdx + c - 1];
        if (eqL.has(c) && v === '=') v = row[c - 1];
        row[c] = v;
      }
      out.push(formatAlignedRow(row, activeSp));
      continue;
    }
    let ti = 0;
    const row = new Array<string>(kk).fill('');
    let fixedCols: Map<number, string> | null = null;
    if (decProfs.length) {
      const firstTok = toks[0];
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
      if (ti >= toks.length) throw new Error('diarthrosis: row field underflow');
      let v = toks[ti++];
      if (p1.has(c)) {
        if (v === '+') {
          const prev = dInt.get(c);
          if (prev === undefined) throw new Error('diarthrosis: +1 before first int');
          v = String(prev + 1);
        }
        dInt.set(c, +v);
      } else if (eqL.has(c) && v === '=') {
        v = row[c - 1];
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
      if (fm) tail = dFc.slice(0, +fm[1]) + fm[2];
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
    out.push(formatAlignedRow(row, activeSp));
  }
  return out.join('\n');
}

/* ---------------------------------------------------------------------------
 * Arm 2: Canonical Indented JSON (`json-indent`)
 * ------------------------------------------------------------------------- */

function buildJsonArm(text: string): { payload: string; clause: string } | null {
  const trimmed = text.trimStart();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
  const hasNl = text.endsWith('\n');
  const m = text.match(/\n([ \t]+)(?=[^\s])/);
  if (!m) return null;
  const indentRaw = m[1];
  const indentArg: string | number = indentRaw.startsWith('\t') ? '\t' : indentRaw.length;
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    return null;
  }
  const canonical = JSON.stringify(obj, null, indentArg) + (hasNl ? '\n' : '');
  if (canonical !== text) return null;
  const payload = JSON.stringify(obj);
  const indentTag = indentArg === '\t' ? 'tab' : String(indentArg);
  const clause = `JSON indent=${indentTag}${hasNl ? '+nl' : ''}.`;
  return { payload, clause };
}

export function decodeJsonClause(clause: string, body: string): string {
  const m = clause.match(/^JSON indent=(tab|\d+)(\+nl)?\.$/);
  if (!m) throw new Error('diarthrosis: malformed JSON clause');
  const indent: string | number = m[1] === 'tab' ? '\t' : +m[1];
  const obj = JSON.parse(body);
  return JSON.stringify(obj, null, indent) + (m[2] ? '\n' : '');
}

/* ---------------------------------------------------------------------------
 * Arm 3: Repeating Git Unified-Diff Headers (`diff-hdr`)
 * ------------------------------------------------------------------------- */

function buildDiffHdrArm(text: string): { payload: string; clause: string } | null {
  const ls = text.split('\n');
  if (ls.some((l) => l.startsWith('D '))) return null;
  const modeCounts = new Map<string, number>();
  const matches: Array<{ idxLine: number; path: string; fullIdx: string; hash: string; mode: string }> = [];
  for (let i = 0; i + 3 < ls.length; i++) {
    const gm = ls[i].match(/^diff --git a\/(.+) b\/\1$/);
    if (!gm) continue;
    const p = gm[1];
    if (p.includes(' ') || !ls[i + 1].startsWith('index ')) continue;
    if (ls[i + 2] !== `--- a/${p}` || ls[i + 3] !== `+++ b/${p}`) continue;
    const fullIdx = ls[i + 1].slice(6);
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
  const out: string[] = [];
  for (let i = 0; i < ls.length; i++) {
    const m = matchByStart.get(i);
    if (m) {
      const idxOut = modalMode && m.mode === modalMode ? m.hash : m.fullIdx;
      out.push(`D ${m.path} ${idxOut}`);
      i += 3;
    } else {
      out.push(ls[i]);
    }
  }
  const payload = out.join('\n');
  const clause = modalMode ? `D p h->git hdr(${modalMode}).` : 'D p h->git hdr.';
  return { payload, clause };
}

export function decodeDiffHdrClause(clause: string, body: string): string {
  const cm = clause.match(/^D p h->git hdr(?:\((\S+)\))?\.$/);
  if (!cm) throw new Error('diarthrosis: malformed diff-hdr clause');
  const modalMode = cm[1] ?? '';
  return body
    .split('\n')
    .flatMap((l) => {
      if (!l.startsWith('D ')) return [l];
      const m = l.match(/^D (\S+) (\S+(?: \d+)?)$/);
      if (!m) throw new Error('diarthrosis: malformed D diff line');
      const idx = m[2].includes(' ') || !modalMode ? m[2] : `${m[2]} ${modalMode}`;
      return [`diff --git a/${m[1]} b/${m[1]}`, `index ${idx}`, `--- a/${m[1]}`, `+++ b/${m[1]}`];
    })
    .join('\n');
}

/* ---------------------------------------------------------------------------
 * Public Clause Router & Fail-Closed Codec Entry Points
 * ------------------------------------------------------------------------- */

export function diarthrosisUndoClause(clause: string, payload: string): string {
  if (/^T\d+\/\d+ /.test(clause)) return decodeTabularClause(clause, payload);
  if (clause.startsWith('JSON indent=')) return decodeJsonClause(clause, payload);
  if (clause.startsWith('D p h->git hdr')) return decodeDiffHdrClause(clause, payload);
  throw new Error('diarthrosis: unknown structural clause — refusing (fail closed)');
}

/**
 * Decode a DIARTHROSIS wire:
 *   - `Φ <clause>\n<rest>` restores `'Φ' + rest` through `sistoleDecode`, then
 *     reverses `<clause>`.
 *   - `Δ <clause>\n<rest>` restores `<rest>` through `sistoleDecode`, then
 *     reverses `<clause>`.
 *   - Any other wire delegates to `sistoleDecode` directly (refusing identity
 *     frontier passthroughs identically to X210).
 */
export function diarthrosisDecode(wire: string): string {
  if (wire.startsWith('Φ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('diarthrosis: malformed Φ clause envelope');
    const clause = wire.slice(2, nl);
    const inner = 'Φ' + wire.slice(nl + 1);
    const payload = sistoleDecode(inner);
    return diarthrosisUndoClause(clause, payload);
  }
  if (wire.startsWith('Δ ')) {
    const nl = wire.indexOf('\n');
    if (nl < 0) throw new Error('diarthrosis: malformed Δ clause envelope');
    const clause = wire.slice(2, nl);
    const inner = wire.slice(nl + 1);
    const payload = sistoleDecode(inner);
    return diarthrosisUndoClause(clause, payload);
  }
  return sistoleDecode(wire);
}

export function diarthrosisEncode(text: string, enc: EncodingName = 'o200k_base'): DiarthrosisResult {
  const started = Date.now();
  const base = sistoleEncode(text, enc);
  let msg = base.message;
  let tokens = base.messageTokens;
  let arm = base.arm;
  let sarms = base.sarms;
  const darms: string[] = [];
  const tried: string[] = [];

  // Own-dispatch gate on base first (fail closed like SYSTOLE)
  let baseExact = false;
  try { baseExact = diarthrosisDecode(msg) === text; } catch { baseExact = base.arm === 'frontier'; }
  if (!baseExact) {
    throw new Error('diarthrosis: base message failed own-dispatch round trip; refusing to emit');
  }

  const rawTok = countTokens(text, enc);
  const candidates: Array<{ name: string; build: () => { payload: string; clause: string } | null; minRawRatio: number }> = [
    { name: 'tabular', build: () => buildTabularArm(text, enc), minRawRatio: 0.94 },
    { name: 'json-indent', build: () => buildJsonArm(text), minRawRatio: 1.05 },
    { name: 'diff-hdr', build: () => buildDiffHdrArm(text), minRawRatio: 1.02 },
  ];

  for (const c of candidates) {
    const res = c.build();
    if (!res) { tried.push(`-${c.name}(skip)`); continue; }
    // Quick lossless check on pre-articulation itself before invoking SYSTOLE
    let preOk = false;
    try { preOk = diarthrosisUndoClause(res.clause, res.payload) === text; } catch { preOk = false; }
    if (!preOk) { tried.push(`-${c.name}(pre-fail)`); continue; }

    const preEst = countTokens(res.payload, enc) + countTokens(res.clause, enc);
    if (c.name === 'tabular' && preEst >= Math.floor(rawTok * c.minRawRatio)) {
      tried.push(`-${c.name}(pre-gate:${preEst}>=${rawTok})`);
      continue;
    }

    const inner = sistoleEncode(res.payload, enc);
    // Do not wrap if inner SYSTOLE itself cannot round-trip through sistoleDecode (e.g. frontier)
    let innerCanDecode = false;
    try { innerCanDecode = sistoleDecode(inner.message) === res.payload; } catch { innerCanDecode = false; }
    if (!innerCanDecode) { tried.push(`-${c.name}(inner-refuses)`); continue; }

    const candWire = inner.message.startsWith('Φ') && !inner.message.startsWith('Φ ')
      ? `Φ ${res.clause}\n${inner.message.slice(1)}`
      : `Δ ${res.clause}\n${inner.message}`;
    const candTok = countTokens(candWire, enc);
    if (candTok >= tokens) {
      tried.push(`-${c.name}(${candTok}>=${tokens})`);
      continue;
    }
    let roundOk = false;
    try { roundOk = diarthrosisDecode(candWire) === text; } catch { roundOk = false; }
    if (!roundOk) {
      tried.push(`-${c.name}(round-fail)`);
      continue;
    }

    tried.push(`+${c.name}(${tokens}->${candTok})`);
    msg = candWire;
    tokens = candTok;
    arm = `diarthrosis:${c.name}`;
    darms.length = 0;
    darms.push(c.name);
    sarms = inner.sarms;
  }

  let decoded = '';
  let exact = false;
  try {
    decoded = diarthrosisDecode(msg);
    exact = decoded === text;
  } catch {
    // Only identity frontier passthroughs legitimately refuse
    exact = arm === 'frontier' && msg === text;
    decoded = exact ? text : '';
  }
  if (!exact) {
    throw new Error('diarthrosis: final message failed own-dispatch verification; refusing to emit');
  }

  const ms = Date.now() - started;
  const note = darms.length
    ? `diarthrosis: arm=${darms[0]}; base ${base.messageTokens} -> ${tokens} (${tokens - base.messageTokens}); frontier ${base.frontierTokens}`
    : `diarthrosis: inherited arm=${base.arm}; base ${base.messageTokens} -> ${tokens} (${tried.join(', ') || 'no arm'}); frontier ${base.frontierTokens}`;

  return {
    codec: 'diarthrosis',
    message: msg,
    decoded,
    exact,
    arm,
    darms,
    sarms,
    messageTokens: tokens,
    baseTokens: base.messageTokens,
    frontierTokens: base.frontierTokens,
    tried,
    ms,
    note,
  };
}
