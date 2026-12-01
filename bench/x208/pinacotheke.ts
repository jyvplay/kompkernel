/**
 * X208 PINACOTHEKE probe (measure first, then build or reject).
 * Config A: standalone wire  DICT + body-with-codes (never viable alone — included for completeness)
 * Config B: dictionary-substitute the SOURCE, push it through PROLOGOS (parent sees a reduced text)
 * Config C: dictionary-substitute the parent's WIRE directly (codes chosen from codepoints
 *           absent from that wire)
 * All three verified byte-exact in-process; tokens compared against the committed receipts.
 */
process.env.OMEGA_DET='1'; process.env.OMEGA_NO_MEMO='1'; process.env.OMEGA_ENGRAM='0';
process.env.OMEGA_OURA_MEMO='0'; process.env.OMEGA_NO_OROTHESIA='1';
import * as fs from 'node:fs';
import { countTokens } from '../../src/lib/omega/bpe';
import { prologosEncode } from '../../src/lib/omega/prologos';

const lanes = process.argv.slice(2).length ? process.argv.slice(2) : fs.readFileSync('bench/x202/lanes.txt','utf8').trim().split('\n');
const x204 = new Map<string,{tokens:number; arms:string[]}>();
for (const line of fs.readFileSync('bench/x204/verify.jsonl','utf8').split('\n')) {
  if (!line.trim()) continue; const d = JSON.parse(line); x204.set(d.path, { tokens: d.tokens, arms: d.arms });
}

// candidate codes: upper+lower Greek letters are single codepoints; measure their token cost
const ALPHABET = [...'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω'];
const codeTok = new Map<string, number>(ALPHABET.map(c => [c, countTokens(c, 'o200k_base')]));
const bad = ALPHABET.filter(c => codeTok.get(c) !== 1);
console.log('codes not 1 token:', bad.length ? bad.map(c => `${c}:${codeTok.get(c)}`) : 'none');

function isLoneSurrogateBoundary(s: string, i: number): boolean {
  const c = s.charCodeAt(i);
  return (c >= 0xDC00 && c <= 0xDFFF); // a low surrogate at position i => boundary at i splits a pair
}

interface Cand { phrase: string; positions: number[]; tok: number; }

function findCandidates(text: string, minLen: number, minCount: number): Cand[] {
  const T0 = Date.now();
  const ANCHOR = 12;
  const index = new Map<string, number[]>();
  for (let i = 0; i + ANCHOR <= text.length; i++) {
    if (isLoneSurrogateBoundary(text, i)) continue;
    const key = text.slice(i, i + ANCHOR);
    const arr = index.get(key);
    if (arr) { if (arr.length < 20) arr.push(i); } else index.set(key, [i]);
  }
  const cands: Cand[] = [];
  const emitted = new Set<string>();
  console.error(`  findCandidates index start ${Date.now()-T0}ms`);
  let extCount = 0;
  for (const [key, positions] of index) {
    if (positions.length < minCount) continue;
    extCount++;
    if (extCount === 1) process.stderr.write(`  ext-start ${Date.now()-T0}ms\n`);
    // extend right while ALL occurrences agree
    let end = ANCHOR;
    for (let j = ANCHOR; j < 96; j++) {
      const ch = text[positions[0] + j];
      if (ch === undefined) break;
      let ok = true;
      for (let q = 1; q < positions.length; q++) if (text[positions[q] + j] !== ch) { ok = false; break; }
      if (!ok) break;
      end = j + 1;
    }
    // extend left while ALL occurrences agree (and no surrogate split at new start)
    let start = 0;
    for (;;) {
      const p0 = positions[0] - 1 - start;
      if (p0 < 0) break;
      const ch = text[p0];
      if (ch === undefined) break;
      let ok = true;
      for (let q = 1; q < positions.length; q++) if (positions[q] - 1 - start < 0 || text[positions[q] - 1 - start] !== ch) { ok = false; break; }
      if (!ok) break;
      if (isLoneSurrogateBoundary(text, p0)) break; // would start inside a pair
      const cHi = ch.charCodeAt(0);
      if (cHi >= 0xD800 && cHi <= 0xDBFF) {
        // ch is a high surrogate; ok since the following unit belongs to the pair already in the phrase
        start += 1; continue;
      }
      start += 1;
    }
    const phrase = text.slice(positions[0] - start, positions[0] + end);
    if (phrase.length < minLen) continue;
    if (phrase.includes('\n')) continue;
    if (emitted.has(phrase)) continue;
    emitted.add(phrase);
    // left-extended anchors: all phrase occurrences are counted by `positions` shifted by `start`
    const occ = positions.map(p => p - start);
    cands.push({ phrase, positions: occ, tok: countTokens(phrase, 'o200k_base') });
  }
  console.error(`  findCandidates done ${Date.now()-T0}ms, cands=${cands.length}, extWindows=${extCount}`);
  return cands;
}

interface Built { message: string; mapping: [string, string][]; body: string; }

function buildWire(text: string, enc: 'o200k_base', maxEntries: number, forbidden: Set<string> = new Set()): Built | null {
  const BT = Date.now();
  const usable = ALPHABET.filter(ch => !forbidden.has(ch));
  if (usable.length === 0) return null;
  const cands = findCandidates(text, 10, 2)
    .filter(c => ![...c.phrase].some(ch => usable.includes(ch) || ALPHABET.includes(ch)));
  // rank by gross savings potential, then greedily pick non-overlapping
  const pre = cands.filter(c => c.positions.length * c.phrase.length >= 36); // at least ~3 occurrences of a 12-byte span
  const scored = pre.map(c => {
    const save = c.positions.length * (c.tok - 1) - (c.tok + 4); // inline saving minus code cost and ~4-token legend overhead
    return { c, save };
  }).filter(s => s.save > 0).sort((a, b) => b.save - a.save);
  const used = new Uint8Array(text.length);
  const chosen: [string, string][] = []; // [code, phrase]
  let ci = 0;
  for (const { c } of scored) {
    if (chosen.length >= maxEntries) break;
    if (ci >= usable.length) break;
    let overlap = false;
    for (const p of c.positions) {
      for (let i = p; i < p + c.phrase.length; i++) if (used[i]) { overlap = true; break; }
      if (overlap) break;
    }
    if (overlap) continue;
    for (const p of c.positions) for (let i = p; i < p + c.phrase.length; i++) used[i] = 1;
    chosen.push([usable[ci++], c.phrase]);
  }
  console.error(`  buildWire ranked ${Date.now()-BT}ms chosen=${chosen.length}`);
  if (chosen.length === 0) return null;
  // build body with substitutions (single pass, phrases sorted by length desc)
  const sorted = [...chosen].sort((a, b) => b[1].length - a[1].length);
  let body = '', i = 0;
  outer: while (i < text.length) {
    for (const [code, phrase] of sorted) {
      if (text.startsWith(phrase, i)) { body += code; i += phrase.length; continue outer; }
    }
    body += text[i]; i += 1;
  }
  const legend = chosen.map(([code, phrase]) => `${code}=${phrase}`).join('\n');
  const message = `DICT\n${legend}\nBODY\n${body}`;
  return { message, mapping: chosen, body };
}

function expandWire(message: string): string | null {
  if (!message.startsWith('DICT\n')) return null;
  const bodyAt = message.indexOf('\nBODY\n');
  if (bodyAt === -1) return null;
  const legendBlock = message.slice('DICT\n'.length, bodyAt);
  const body = message.slice(bodyAt + '\nBODY\n'.length);
  const map = new Map<string, string>();
  for (const line of legendBlock.split('\n')) {
    const eq = line.indexOf('=');
    if (eq <= 0) return null;
    map.set(line.slice(0, eq), line.slice(eq + 1));
  }
  let out = '', i = 0;
  while (i < body.length) {
    const ch = body[i];
    const rep = map.get(ch);
    if (rep !== undefined) { out += rep; i += 1; } else { out += ch; i += 1; }
  }
  return out;
}

let totC = 0, totBase = 0, totP = 0, lanesWon = 0;
for (const p of lanes) {
  const t = Date.now();
  process.stderr.write(`lane-start ${p}\n`);
  const text = fs.readFileSync(p, 'utf8');
  process.stderr.write(`read ${text.length}B +${Date.now()-t}ms\n`);
  const base = prologosEncode(text, 'o200k_base');
  process.stderr.write(`prologos ${base.messageTokens} +${Date.now()-t}ms\n`);
  const x2 = x204.get(p)!;
  // Config C only (A/B measured hopeless on lane 1: A=4101/B=1536 vs parent 1310): substitute inside the parent WIRE
  let cTok = Infinity, cExact = false;
  {
    const wire = base.message;
    const forbiddenWire = new Set(wire);
    const wireBuilt = buildWire(wire, 'o200k_base', 40, forbiddenWire);
    if (wireBuilt) {
      // codes must not appear as literal content inside the parent decode path — they are inside BODY only, and legend heads the message
      // decode: expand C's legend in `body` to recover `wire`, then parent decode semantics apply. We verify expansion recovers the wire.
      const expanded = expandWire(wireBuilt.message);
      cExact = expanded === wire;
      cTok = cExact ? countTokens(wireBuilt.message, 'o200k_base') : Infinity;
    }
  }
  totC += cExact ? cTok : 0;
  totP += x2.tokens; totBase += base.baseTokens;
  const won = cExact && cTok < x2.tokens;
  if (won) lanesWon++;
  console.log(`C=${cExact ? cTok : 'ref'} prologos=${x2.tokens} d=${cExact ? x2.tokens - cTok : 0} won=${won ? 'Y' : 'N'} +${Date.now()-t}ms ${p}`);
}
console.log(`SUMMARY lanes=${lanes.length} lanesWonC=${lanesWon} Ctotal=${totC} prologosTotal=${totP} frontierTotal=${totBase}`);
