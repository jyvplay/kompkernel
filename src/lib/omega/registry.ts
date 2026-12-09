import { diorthosiEncode } from './diorthosi';
/**
 * src/lib/omega/registry.ts
 * =============================================================================
 * REAL-BPE AUDIT HARNESS FOR EVERY CODEC SHIPPED IN THIS REPOSITORY
 *
 * The application's own metrics module estimates tokens (estimateTokensBPE /
 * chars-per-4 style heuristics). Both are surfaced here beside the real 
 * tiktoken-equivalent count so the estimation error is visible and quantified.
 *
 * Every run is independently round-trip checked where a decoder exists.
 * Failures are reported, never hidden.
 * =============================================================================
 */

import { PRESETS, type NeuraleseOptions } from '@/lib/neuralese';
import { convertAdvanced, DEFAULT_ADVANCED } from '@/lib/neuralese-advanced';
import { encodeLosslessAscii } from '@/lib/neuralese-lossless';
import { cavemanCompress } from '@/lib/neuralese-caveman';
import { compressDragi } from '@/lib/neuralese-dragi';
import { compressWenyan } from '@/lib/neuralese-wenyan';
import { compressComposite, compressDragiAtScale } from '@/lib/neuralese-composite';
import { compileOrdosTriBand } from '@/lib/neuralese-ordos';
import { encodeAsg } from '@/lib/neuralese-asg';
import { compressAst } from '@/lib/neuralese-ast';
import { compileNoether } from '@/lib/neuralese-noether';
import { compressHolographic } from '@/lib/neuralese-holographic';
import { compressCaveHolo } from '@/lib/neuralese-caveholo';
import { compressIbCaveHolo } from '@/lib/neuralese-ib';

import { countTokens, encodeIds, type EncodingName } from './bpe';
import { omegaXiCompress, omegaXiDecode } from './atom-codec';
import { veritasEncode } from './veritas';
import { quasarEncode } from './quasar';
import { helixEncode } from './helix';
import { meridianEncode } from './meridian';
import { plexusEncode } from './plexus';
import { pulseEncode } from './pulse';
import { anaphoraEncode } from './anaphora';
import { axiomEncode } from './axiom';
import { tesseraEncode } from './tessera';
import { strataEncode } from './strata';
import { signetEncode } from './signet';
import { mosaicEncode } from './mosaic';
import { atlasEncodeCached as atlasEncode } from './atlas';
import { auroraEncodeCached as auroraEncode } from './aurora';
import { crownEncodeCached as crownEncode } from './crown';
import { irisEncode } from './iris';
import { kernelEncode } from './kernel';
import { zenithEncode } from './zenith';
import { eclipseEncode } from './eclipse';
import { rosettaEncode } from './rosetta';
import { harmoniaEncode } from './harmonia';
import { aetherEncode, aetherDecode, aetherDecoderPrompt, AETHER_SYSTEM_PROMPT } from './aether';
import { panaceaEncode, panaceaDecode, panaceaDecoderPrompt, PANACEA_SYSTEM_PROMPT } from './panacea';
import { synapseEncode, synapseDecode, synapseDecoderPrompt, SYNAPSE_SYSTEM_PROMPT } from './synapse';
import { noesisEncode, noesisDecode, noesisDecoderPrompt, NOESIS_SYSTEM_PROMPT } from './noesis';
import { apeironEncode, apeironDecode, apeironDecoderPrompt, APEIRON_SYSTEM_PROMPT } from './apeiron';
import { pantheonEncode, pantheonDecode, pantheonDecoderPrompt, PANTHEON_SYSTEM_PROMPT } from './pantheon';
import { telosEncode, telosDecode, telosDecoderPrompt, TELOS_SYSTEM_PROMPT } from './telos';
import { archeEncode, archeDecode, archeDecoderPrompt, ARCHE_SYSTEM_PROMPT } from './arche';
import { genesisEncode, genesisDecode, genesisDecoderPrompt, GENESIS_SYSTEM_PROMPT } from './genesis';
import { omniEncode, omniDecode, omniDecoderPrompt, OMNI_SYSTEM_PROMPT } from './omni';
import { khorosEncode, khorosDecode, khorosDecoderPrompt, KHOROS_SYSTEM_PROMPT } from './khoros';
import { kairosEncode, kairosDecode, kairosDecoderPrompt, KAIROS_SYSTEM_PROMPT } from './kairos';
import { anankeEncode, anankeDecode, anankeDecoderPrompt } from './ananke';
import { moiraEncode, moiraDecode, moiraDecoderPrompt } from './moira';
import { nemesisEncode, nemesisDecode, nemesisDecoderPrompt } from './nemesis';
import { themisEncode, themisDecode, themisDecoderPrompt } from './themis';
import { dikeEncode } from './dike';
import { eupraxiaEncode } from './eupraxia';
import { metisEncode } from './metis';
import { proteusEncode } from './proteus';
import { logosEncode } from './logos';
import { hermesEncode } from './hermes';
import { chironEncode, KAIROS_WORK_UNITS } from './chiron';
import { tachysEncode } from './tachys';
import { hydraEncode } from './hydra';
import { glossiaEncode } from './glossia';
import { eidosEncode } from './eidos';
import { aionEncode } from './aion';
import { mnemosyneEncode } from './mnemosyne';
import { nyxEncode } from './nyx';
import { echoEncode } from './echo';
import { letheEncode } from './lethe';
import { oracleEncode } from './oracle';
import { stichosEncode, stichosMetatronEncode } from './stichos';
import { periodosEncode } from './periodos';
import { anamnesisEncode } from './anamnesis';
import { ariadneEncode } from './ariadne';
import { sibylEncode } from './sibyl';
import { sequoyahEncode } from './sequoyah';
import { thothEncode } from './thoth';
import { palimpsestEncode } from './palimpsest';
import { daedalusEncode } from './daedalus';
import { grammaEncode } from './gramma';
import { kalligraphosEncode } from './kalligraphos';
import { crasisEncode } from './crasis';
import { anagnorisisEncode } from './anagnorisis';
import { enthymemeEncode } from './enthymeme';
import { epagogeEncode } from './epagoge';
import { elleipsisEncode } from './elleipsis';
import { paradeigmaEncode } from './paradeigma';
import { synartesisEncode } from './synartesis';
import { denEncode } from './dendron';
import { densEncode } from './dendrons';
import { gnomonEncode } from './gnomon';
import { akolouthiaEncode, akolouthiaDecode } from './akolouthia';
import { akolouthia2Encode, akolouthia2Decode } from './akolouthia2';
import { horaEncode, horaDecode } from './hora';
import { hemeraEncode, hemeraDecode } from './hemera';
import { stigmeEncode, stigmeDecode } from './stigme';
import { morpheEncode, morpheDecode } from './morphe';
import { syzeuxisEncode, syzeuxisDecode } from './syzeuxis';
import { lexisEncode, lexisDecode, lexisFold, lexisUnfold } from './lexis';
import { stoichosEncode, stoichosDecode } from './stoichos';
import { psephosEncode, psephosDecode } from './psephos';
import { aetosEncode, aetosDecode } from './aetos';
import { symplokeEncode, symplokeDecode } from './symploke';
import { metathesisEncode, metathesisDecode } from './metathesis';
import { syntomosEncode, syntomosDecode } from './syntomos';
import { synkopeEncode, synkopeDecode } from './synkope';
import { tachosEncode, tachosDecode } from './tachos';
import { heuresisEncode, heuresisDecode } from './heuresis';
import { euthynteriaAudit } from './euthynteria';
import { workBudgetFor, chironBudgetFor } from './workmeter';
import { timemaEncode, timemaDecode } from './timema';
import { oikonomiaEncode, oikonomiaDecode } from './oikonomia';
import { pyknosisEncode, pyknosisDecode } from './pyknosis';
import { syncopeEncode, syncopeDecode } from './syncope';
import { anadiplosisEncode, anadiplosisDecode } from './anadiplosis';
import { euteleiaEncode, euteleiaDecode } from './euteleia';
import { ouraEncode, ouraDecode } from './oura';
import { apographeEncode, apographeDecode, apographeArmOf } from './apographe';
import { metronEncode, metronDecodeResult } from './metron';
import { typosEncode, typosDecode } from './typos';
import { kannabosEncode } from './kannabos';
import { kenonEncode } from './kenon';
import { aitherEncode, aitherDecode } from './aither';
import { diastemaEncode } from './diastema';
import { archetyponEncode } from './archetypon';
import { synkrisisEncode } from './synkrisis';
import { bifrontEncode } from './bifront';
import { tagstackEncode, tagstackFrontier } from './tagstack';
import { syntaxisEncode } from './syntaxis';
import { brachysEncode, brachysDecodeMessage } from './brachys';
import { austereEncode } from './austere';
import { prosphysisEncode } from './prosphysis';
import { stoicheionEncode } from './stoicheion';
import { stichomythiaEncode } from './stichomythia';
import { stadionEncode } from './stadion';
import { tachydromosEncode } from './tachydromos';
import { prologosEncode } from './prologos';
import { syllogeEncode } from './sylloge';
import { elachistosEncode } from './elachistos';
import { ptychionEncode } from './ptychion';
import { kriterionEncode } from './kriterion';
import { sistoleEncode } from './systole';
import { diarthrosisEncode } from './diarthrosis';
import { systasisEncode } from './systasis';
import { repriseEncode } from './reprise';
import { fotarEncode } from './fotar';
import { engrammaEncode } from './engramma';
import { proboleEncode } from './probole';
import { jsonEscapeFoldEncode } from './json-escape-fold';
import { siblingTemplateEncode } from './sibling-template';
import { nestEncode } from './nest';
import { kolumnEncode } from './kolumn';
import { atxReleaseEncode } from './atx-release';
import { syllogismosEncode } from './syllogismos';
import { diptychonEncode } from './diptychon';
import { taxisEncode } from './taxis';
import { athroismosEncode } from './athroismos';
import { kephalaionEncode } from './kephalaion';
import { isoskelesEncode } from './isoskeles';
import { syzygiaEncode } from './syzygia';
import { zygonEncode } from './zygon';
import { bathmosEncode } from './bathmos';
import { eirmosEncode } from './eirmos';
import { syndesmosEncode } from './syndesmos';
import { rhizomaEncode } from './rhizoma';
import { alphafoldEncode } from './alphafold';
import { chironDecode } from './chiron';
import { daedalusDualEncode } from './daedalus-dual';
import { lakonikosEncode } from './lakonikos';
import { lakonikosDualEncode } from './lakonikos-d';
import { tabminEncode } from './tabmin';
import { uuidfoldEncode } from './uuidfold';
import { dirfoldEncode } from './dirfold';
import { dittoEncode } from './ditto';
import { phalanxEncode } from './phalanx';
import { phalanx2Encode } from './phalanx2';
import { phalanx3Encode } from './phalanx3';
import { phalanx4Encode } from './phalanx4';
import { phalanxA1Encode } from './phalanx-a1';
import { phalanxA2Encode } from './phalanx-a2';
import { phalanxA3Encode } from './phalanx-a3';
import { phalanxA4Encode } from './phalanx-a4';
import { phalanxA5Encode } from './phalanx-a5';
import { phalanxA6Encode } from './phalanx-a6';
import { phalanxA7Encode } from './phalanx-a7';
import { phalanxA8Encode } from './phalanx-a8';
import { phalanxA9Encode } from './phalanx-a9';
import { veritasNEncode } from './veritas-n';
import { veritasREncode } from './veritas-r';
import { veritasKEncode } from './veritas-k';
import { veritasMEncode } from './veritas-m';
import { veritasQEncode } from './veritas-q';
import { veritasPEncode } from './veritas-p';
import { phalanxA10Encode } from './phalanx-a10';
import { veritasCEncode } from './veritas-c';
import { veritasUEncode } from './veritas-u';
import { veritasEncodeMulti, withVxLegend, veritasDecodeL } from './veritas-w';
import { amphoraEncode } from './amphora';
import { kanonEncode } from './kanon';
import { icarusEncode } from './icarus';
import { orthosEncode } from './orthos';
import { stentorEncode } from './stentor';
import { abacusEncode } from './abacus';
import { procrustesEncode } from './procrustes';
import { circeEncode } from './circe';
import { chimeraEncode } from './chimera';
import { caesuraEncode } from './caesura';
import { syntagmaEncode } from './syntagma';
import { prosoponEncode } from './prosopon';
import { epistleEncode } from './epistle';
import { arithmosEncode } from './arithmos';
import { kallosEncode } from './kallos';
import { panoptesEncode } from './panoptes';
import { epistemeEncode } from './episteme';
import { metatronEncode } from './metatron';
import { synizesisEncode } from './synizesis';
import { syntomiaEncode } from './syntomia';
import { brachylogiaEncode } from './brachylogia';
import { pinaxEncode } from './pinax';
import { tachygrafiaEncode } from './tachygrafia';
import { mesonEncode } from './meson';
import { synedriaStats, synedriaReset } from './synedria';
import { enallageEncode } from './enallage';
import { mekosEncode } from './mekos';
import { synthesisEncode } from './synthesis';
import { symmetronEncode, symmetronDecode } from './symmetron';
import { merismosEncode } from './merismos';
import { parataxisEncode } from './parataxis';
import { schemaEncode } from './schema';
import { sphragisEncode } from './sphragis';
import { kermaEncode } from './kerma';
import { eustochiaEncode } from './eustochia';
import { akribeiaEncode } from './akribeia';
import { logistikeEncode } from './logistike';
import { polytroposEncode } from './polytropos';
import { kionesEncode } from './kiones';
import { plinthosEncode } from './plinthos';
import { anastropheEncode } from './anastrophe';
import { kappaEncode } from './kappa';
import { phraseEncode } from './phrase';
import { tauEncode } from './tau';
import { valenceEncode } from './valence';
import { astralEncode } from './astral';
import { aeonEncode } from './aeon';
import { phoenixEncode } from './phoenix';
import { valkyrieEncode } from './valkyrie';
import { solarisEncode } from './solaris';
import { hyperionEncode } from './hyperion';
import { polarisEncode } from './polaris';
import { astraeaEncode } from './astraea';
import { harmosEncode } from './harmos';
import { chronosEncode } from './chronos';
import { tensorEncode } from './tensor';
import { lumenEncode } from './lumen';
import { hypergraphEncode } from './hypergraph';
import { synergyEncode } from './synergy';
import { kineticEncode } from './kinetic';
import { quantumEncode } from './quantum';
import { nebulaEncode } from './nebula';
import { zeroEncode } from './zero';
import { orionEncode } from './orion';
import { exodusEncode } from './exodus';
import { cadmusEncode } from './cadmus';
export { evaluateAllCodecsDynamically, type SynthesisSummary, type CodecEvaluationRun } from './codec-synthesis';

export type Fidelity = 'exact' | 'lossy' | 'unverified';

export interface CodecRun {
  key: string;
  label: string;
  family: string;
  fidelity: Fidelity;
  output: string;
  outChars: number;
  inTokens: number;
  outTokens: number;
  savingsPct: number;
  heuristicSavingsPct: number;
  estimateErrorPts: number;
  exact: boolean | null;
  tokensPerChar: number;
  ms: number;
  error?: string;
  note?: string;
  /** One-chat message cost in o200k tokens (decoder contract + wire, counted once).
   * Codec-reported (r.oneChat); when the output is the input unchanged it is the raw input count;
   * null when the codec reports no message cost (wire-only, inadmissible for ranking). */
  oneChatTokens: number | null;
}

const heuristicTokens = (s: string): number => Math.max(1, Math.round(s.length / 4));

export function makeExactTokenCounter(tokenizer: { name: string; encode: (text: string) => number[] }) {
  return (text: string) => tokenizer.encode(text).length;
}

export function realTokenCounter(enc: EncodingName) {
  return makeExactTokenCounter({
    name: enc,
    encode: (text: string) => encodeIds(text, enc),
  });
}

interface Entry {
  key: string;
  label: string;
  family: string;
  fidelity: Fidelity;
  deep?: boolean;
  run: (text: string, enc: EncodingName) => Promise<{ output: string; decoded?: string | null; note?: string; oneChat?: number }>;
}

function presetEntries(): Entry[] {
  return (Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => ({
    key: `preset_${String(k)}`,
    label: `${PRESETS[k].label}`,
    family: 'neuralese',
    fidelity: 'lossy' as Fidelity,
    run: async (text: string) => {
      const r = convertAdvanced(text, PRESETS[k].options as NeuraleseOptions, DEFAULT_ADVANCED);
      return { output: r.output, decoded: r.roundTrip ?? null };
    },
  }));
}

export function codecEntries(): Entry[] {
  const base: Entry[] = [
    ...presetEntries(),
    {
      key: 'veritasVx',
      label: '⟁ VERITAS-VX',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = veritasEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'exodus',
      label: '🌌 EXODUS-E1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = exodusEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'tensor',
      label: '𔔁 TENSOR-T1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = tensorEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'lumen',
      label: '💡 LUMEN-L1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = lumenEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'hemera', label: '☀ HEMERA (Calendar-day deltas: a date 1–31 days from the previous date is written as ※dN; a same-date ms timestamp as HORA’s ※N; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = hemeraEncode(t, enc); const decoded = hemeraDecode(r.wire, r.arm); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; days=${r.days}; ms=${r.ms}; ${r.notes}` }; },
    },
    {
      key: 'stigme', label: '· ΣΤΙΓΜΗ (Separator elision for tokens whose punctuation the reader recomputes: an ISO date YYYY-MM-DD becomes its 8 digits, THH:MM:SS becomes THHMMSS, and a clock after a date and a space loses its colons; one clause per shape restores them. Every elision is verified by a full restore round trip before it is kept, so a digit run that would be mis-read costs one date, not the whole arm. Wire = the cheapest of LAKONIKOS, LAKONIKOS-D and AKOLOUTHIA-2 on the elided text; identity arm = the cheapest of the three on the original text, so M never exceeds min(LAKONIKOS, LAKONIKOS-D, AKOLOUTHIA-2))', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stigmeEncode(t, enc); const decoded = stigmeDecode(r.wire, r.clauses, r.sep, r.armTag); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; clauses=${r.clauses.join('+') || '-'} (${r.clauseTokens} tok); dates=${r.dates}; T-times=${r.times}; after=${r.afters}; dropped=${r.dropped}; wire=${r.armTag}; M=${r.messageTokens} vs identity ${r.identityTokens}` }; },
    },
    {
      key: 'morphe', label: '◈ ΜΟΡΦΗ (Auto-fitted shape-rule layer: instead of three hard-coded clauses, a rule library is fitted to the payload -- decimal precision, dominant timezone offset, integer grouping, URL scheme, UUID dashes, hex colours, XML entities -- and each rule is accepted only if (P1) the payload is uniform under it, (P2) the reader’s rule is total, and (P3) the wire plus clause beats the identity arm. Rule sets are then pruned by backward elimination, because rules interact through the grammar. Wire = cheapest of LAKONIKOS, LAKONIKOS-D, AKOLOUTHIA-2 on the transformed text; identity arm = cheapest on the original.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = morpheEncode(t, enc); const decoded = morpheDecode(r.wire, { rules: r.rules, sep: r.sep, after: r.after, tag: r.armTag }); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `rules=${r.rules.join('+') || '-'} (${r.clauseTokens} tok); rejected=[${r.rejected.join(',')}]; hits=${JSON.stringify(r.hits)}; wire=${r.armTag}; M=${r.messageTokens} vs identity ${r.identityTokens}` }; },
    },
    {
      key: 'syzeuxis', label: '⋈ ΣΥΖΕΥΞΙΣ (Column-major conjunction: KIONES proved tabular redundancy lives down the columns and MORPHE proved shape rules should fit themselves to the payload, but the two were never combined — KIONES transposes and then runs the pre-MORPHE stack, while MORPHE fits rules in row-major order where a value column is never contiguous. Because MORPHE’s rules carry uniformity preconditions, row-major scope means one stray year vetoes a rule for every value that would have benefited; column-major makes that precondition local. Measured arms: row-morphe, row-eidos, row-aion, col-bare, col-morphe, col-eidos, col-aion; cheapest byte-exact arm wins and every arm is exposed in `armTokens`.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = syzeuxisEncode(t, enc); const decoded = syzeuxisDecode(r.wire, { arm: r.arm, rules: r.rules, sep: r.sep, after: r.after, tag: r.tag }); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; rules=[${r.rules.join('+')}]; transpose=${r.transpose.applied ? r.transpose.rows + 'x' + r.transpose.cols : 'no'}; arms=${JSON.stringify(r.armTokens)}; M=${r.messageTokens} vs identity ${r.inTokens}` }; },
    },
    {
      key: 'lexis', label: 'λεξις ΛΕΞΙΣ (Junction refolding: English orthography contains derivable junctions — after a sentence mark in { . , ; : } the next thing is essentially always one space and a new word, so that space carries almost no information and can be deleted, then restored by a stated rule. What makes this a codec rather than a trick is the derivable/danger partition: any occurrence of a sentence mark immediately followed by a non-space character with NO space is NOT derivable, and would be corrupted by the inverse rule, so the encoder detects those and rewrites them with an adaptive single-token sentinel chosen per text from a pool of marks that do not occur in the wire. The fold is tried in BOTH composition orders — outside the parent (fold the parent’s wire) and inside it (fold the text, then let the parent encode) — because folding changes token boundaries and can therefore help or hurt the parent’s span discovery; the same lesson SYZEUXIS taught about row-major vs column-major. Ships only when the round trip is byte exact AND the measured message strictly beats the parent alone.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const cut = (r: any) => { const dp: string = r.decoderPrompt; return { wire: String(r.wire), contract: dp.slice(String(r.wire).length + 1) }; };
        const parents = [
          { name: 'identity', run: (x: string) => ({ wire: x, contract: 'Print the text exactly as given.' }), undo: (w: string) => w },
          { name: 'lakonikos', run: (x: string) => cut(lakonikosEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'daedalus', run: (x: string) => cut(daedalusEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'polytropos', run: (x: string) => cut(polytroposEncode(x, enc)), undo: (w: string) => chironDecode(w) },
        ];
        const r = lexisEncode(t, enc, parents as any);
        const decoded = lexisDecode(r.wire, r.decodeConfig);
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; order=${r.order}; folds=${r.folds}; dangers=${r.dangers}; sentinels=[${r.sentinels.join('')}]; M=${r.messageTokens} vs identity ${r.inTokens}; ${r.notes}` };
      },
    },
    {
      key: 'stoichos', label: 'στοιχεῖον ΣΤΟΙΧΟΣ (Derivable-character elimination, generalized from one rule to a searched rule family. LEXIS established one instance — after a sentence mark in { . , ; : } the next thing is essentially always exactly one space, so that space is derivable and can be deleted then restored by a stated rule. STOICHOS keeps that instance and adds the two structural junctions that carry hybrid prose: after a line-initial run of # * + - > (markdown headings, bullets, email quoting), and after a line-initial number plus . or ) (numbered lists). The contribution is the search, not the list: every junction site is either derivable (a space is present, delete it) or danger (no space is present, and the inverse rule would INSERT one that was never there — J. L., / 3.14 / file.ts / #include), and each mark has its own folds-versus-dangers economics, so the two folds are tried separately in both composition orders and the cheaper one ships. Mark dangers are neutralised by REPLACING the mark with a per-mark sentinel, so they cost nothing; structural dangers have no single character to replace and pay one token.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const cut = (r: any) => { const dp: string = r.decoderPrompt; return { wire: String(r.wire), contract: dp.slice(String(r.wire).length + 1) }; };
        const parents = [
          { name: 'identity', run: (x: string) => ({ wire: x, contract: 'Print the text exactly as given.' }), undo: (w: string) => w },
          { name: 'lakonikos', run: (x: string) => cut(lakonikosEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'daedalus', run: (x: string) => cut(daedalusEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'polytropos', run: (x: string) => cut(polytroposEncode(x, enc)), undo: (w: string) => chironDecode(w) },
        ];
        const r = stoichosEncode(t, enc, parents as any);
        const decoded = stoichosDecode(r.wire, r.decodeConfig);
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; order=${r.order}; kind=${r.decodeConfig.kind}; folds=${r.folds}; dangers=${r.dangers}; sentinel=${r.sentinel ?? 'none'}; M=${r.messageTokens} vs identity ${r.inTokens}; ${r.notes}` };
      },
    },
    {
      key: 'psephos', label: 'ψῆφος PSEPHOS (Digit-lattice collapse. A BPE tokenizer charges a separate token for the punctuation that lives INSIDE a number, and that punctuation is a pure function of the digits — so it is derivable in exactly the sense LEXIS established for the space after a sentence mark, but worth far more per site because the space LEXIS deletes is usually absorbed into the following word token whereas an intra-number hyphen or colon is a token of its own. Measured on o200k_base: "2026-08-14" costs 6 tokens and "20260814" costs 3; "00:02:05" costs 5 and "000205" costs 2. Two formats ship, chosen because their inverse is a FUNCTION: date8 (YYYY-MM-DD to 8 digits) and time6 (HH:MM:SS to 6 digits). Deliberately excluded as not invertible: thousands separators ("18442" cannot be told from a collapsed "18,442"), dotted quads and semver (a collapsed run cannot be re-split). The contribution is the ambiguity guard, not the two formats. Collapsing is only valid if the reader can distinguish a collapsed number from one that was always bare, and three failure modes are checked mechanically at encode time: MERGE (a candidate whose neighbour is a digit would fuse into a longer run and lose its identifying width, so it is skipped), COLLIDE (the text already contains a bare run of the same width — the fractional part of "77.44539475" is exactly 8 digits — resolved by picking the cheaper of two modes, ESCAPE which marks the few bare runs with a trailing sentinel or MARK which marks the collapsed numbers with a leading sentinel, each sentinel costing one token), and SENTINEL LEAK (the sentinel, or a sentinel-plus-run pair, already occurs where the decoder would read it, resolved by walking a sentinel pool and verifying each candidate; if none is safe the format is skipped entirely rather than risking corruption). Like LEXIS the fold is tried in BOTH composition orders, and the ordering here is forced by measurement: collapsing BEFORE the parent lets the grammar of the parent see collapsed digits and destroys rules it would otherwise have spent tape on, while collapsing AFTER the parent is nearly free of material because the grammar has already replaced the dates with glyphs — collapsing before POLYTROPOS recovered 185 tokens on sp500-200.csv where collapsing after recovered 0. Ships only when the full decode is byte exact.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const cut = (r: any) => { const dp: string = r.decoderPrompt; return { wire: String(r.wire), contract: dp.slice(String(r.wire).length + 1) }; };
        const parents = [
          { name: 'identity', run: (x: string) => ({ wire: x, contract: 'Print the text exactly as given.' }), undo: (w: string) => w },
          { name: 'lakonikos', run: (x: string) => cut(lakonikosEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'daedalus', run: (x: string) => cut(daedalusEncode(x, enc)), undo: (w: string) => chironDecode(w) },
          { name: 'polytropos', run: (x: string) => cut(polytroposEncode(x, enc)), undo: (w: string) => chironDecode(w) },
        ];
        const r = psephosEncode(t, enc, parents as any);
        const decoded = psephosDecode(r.wire, r.decodeConfig);
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; collapsed=${r.stats.totalCollapsed}; bare=${r.stats.totalBare}; modes=[${r.stats.formats.map((f: any) => f.name + ':' + f.mode + (f.sentinel || '')).join(' ')}]; M=${r.messageTokens} vs identity ${r.inTokens}; ${r.notes}` };
      },
    },
    {
      key: 'aetos', label: 'ἀετός AETOS (Learned separator lattice — PSEPHOS generalized from two hard-coded formats to a shape set read off the document. PSEPHOS proved the law: a BPE tokenizer charges a separate token for punctuation living INSIDE a number, even though that punctuation is a pure function of the digits once the format is known ("2026-08-14" 6 tokens vs "20260814" 3; "1.2.3" 5 vs "123" 2). But PSEPHOS shipped exactly two formats, date8 and time6, chosen by hand, and explicitly excluded thousands separators, dotted quads and semver as not invertible. AETOS replaces the hand choice with a LATTICE. Fixed tier: the four timestamp shapes that recur across engineering text (YYYY-MM-DD, HH:MM:SS, ISO-T datetime, space-separated datetime). Learned tier: every shape of the form "k digit groups joined by one separator", for k in 2..5 and separator in { . , : - / _ space }. A learned shape is admitted only if EVERY match in the document has the SAME digit-group width vector. Constant width is exactly the condition under which the inverse is statable in one clause ("expand 4 digits to d.dd.d"); a document mixing 1.2.3 with 10.20.30 has no fixed-width inverse and is rejected. That single predicate converts PSEPHOS two hand-picked exceptions into a general rule, and it is why AETOS can collapse dotted quads and semver safely where PSEPHOS could not. A fourth invariant, WIDTH-UNIQ, joins PSEPHOS three: two enabled shapes may never share a digit width or the decoder cannot tell which template to apply, so the best-scoring shape per width survives. PSEPHOS other guards carry over unchanged and are re-verified on every emitted wire — MERGE (a candidate touching a digit outside itself would fuse and lose its width), COLLIDE (a bare run of the same width already exists; resolved by the cheaper of ESCAPE and MARK with a sentinel, and the shape is DISABLED if no sentinel is safe), SENTINEL LEAK. The second change is that the shape subset is chosen by a GREEDY SEARCH scored on the real objective, countTokens(wire) + countTokens(contract), rather than being a constant: a shape saving three tokens is a net loss if it is the only reason the "Numbers: expand ..." sentence exists, and with a learned shape set that trade-off can no longer be decided once at design time. Both composition orders are tried against all four parents. Ships only when the full decode is byte exact.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r2 = aetosEncode(t, enc);
        const decoded2 = aetosDecode(r2.wire, { stats: r2.stats, order: r2.order, undo: r2.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r2.wire, decoded: decoded2, oneChat: r2.messageTokens, note: `parent=${r2.parent}; order=${r2.order}; shapes=[${r2.shapes.join(' ')}]; collapsed=${r2.stats.totalCollapsed}; bare=${r2.stats.totalBare}; M=${r2.messageTokens} vs identity ${r2.inTokens}; ${r2.notes}` };
      },
    },
    {
      key: 'symploke', label: 'συμπλοκή SYMPLOKE (Braided contract — X26. Every codec in this stack paid for each new rule with a WHOLE NEW SENTENCE. AETOS shipped a grammar sentence plus a "Numbers: expand N digits to P." sentence plus one more per sentinel, and each of those sentences re-paid the same fixed toll: a capital, a subject, a verb, a period. Meanwhile X26 closed the wire-side search space entirely — an unbounded phrase-grammar oracle LOSES to POLYTROPOS on all four prose lanes, a 25s/60s/150s budget returns the identical wire, token-level RePair loses by 26-75 tokens/lane, character-level RePair selects zero rules, line permutation gains at most 16 tokens against a 17-401 token permutation cost, second-level grammar merging gains exactly 0 on all 26 lanes, and tape reordering is worth 1-2 tokens because the boundary tax is already negative. So the only surface left was the one place every codec had been overpaying without measuring: the contract. SYMPLOKE\'s observation is that the parent sentence already establishes everything a second sentence needs — the ¶ landmark, the direction of reading, the verb "expand", the output discipline — so every further rule is braided into it as a CONJUNCT and pays only its marginal words. Measured on o200k_base against the 25-token parent clause: a shorter-but-complete base wording is -5, inlining the digit rule instead of appending it is -2, inlining the sentinel rule is -5. A lane shipping both digit shapes and a sentinel saves 10 tokens; EVERY lane saves at least 5, because the base wording alone is shorter. That generality is the point — contract cost is a fixed tax paid by every message, so it is the one lever that pays on prose, where every wire-side mechanism measured this turn returned exactly zero. The cost model is the same greedy search as AETOS, scored on countTokens(wire) + countTokens(contract), but with the empty shape set as the incumbent so it can never regress, and with the contract actually emitted re-derived per trial rather than inherited from the parent. Three correctness guards were forced by measurement. (1) EVERY shape must restate its own width; an early draft let later shapes ride on the first one\'s verb and produced "8 digits become YYYY-MM-DD, dd:dd" — 2 tokens cheaper and silently undecodable, because the reader is never told that FOUR digits become dd:dd. The TypeScript round trip could not see this, since symplokeUncollapse reads its shape table from stats rather than from the contract; only the independent from-spec decoder in bench/x26/selfdecode.py, which is handed nothing but the message, catches it, and it now rejects any conjunct with leftover tokens. (2) No tape means no grammar sentence: with the identity parent the wire carries no glyph tape, and emitting the 19-token grammar clause anyway turned git-log-fuller from a 143-token passthrough into a 162-token regression. (3) Nesting is detected, not assumed — if no rule\'s expansion references an earlier glyph the contract says "expand" rather than "expand repeatedly", saving one more token; when undetectable it over-claims recursion, since an extra pass over a flat tape is a no-op while under-claiming corrupts a nested one. All six load-bearing facts are still stated: names, tape position, entry delimiter, expansion scope, recursion, output.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r3 = symplokeEncode(t, enc);
        const decoded3 = symplokeDecode(r3.wire, { stats: r3.stats, order: r3.order, undo: r3.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r3.wire, decoded: decoded3, oneChat: r3.messageTokens, note: `parent=${r3.parent}; order=${r3.order}; shapes=[${r3.shapes.join(' ')}]; wire=${r3.messageTokens - (r3.contract ? 1 : 0)}; contract=${r3.contract.length ? r3.contract : '(none)'}` };
      },
    },
    {
      key: 'metathesis', label: 'μετάθεσις METATHESIS (Glyph-alphabet relayout — X27. Every prior codec in this stack priced a glyph at a flat ~0.801 tokens per body occurrence. That figure is the MEAN OF A BIMODAL DISTRIBUTION, and the bimodality is the entire opportunity this codec exploits. Measured on the real wire: a run of three adjacent glyphs costs ONE token, a run of two costs ONE token, and a single glyph costs ONE token. A run of k adjacent glyphs costs about what one glyph costs, because o200k_base carries vocabulary entries for word-like sequences inside a script. So the real unit of cost is the RUN, not the glyph. Which pool character stands for which phrase decides which glyphs end up adjacent, and therefore how many runs the tokenizer can swallow. METATHESIS changes nothing else: it adds, removes and alters no rule, it changes only the bijection from rules to pool characters, and it does so AFTER the wire is final, scoring the real emitted wire with the real tokenizer. This is provably semantics-preserving: for any injective map A from the parent glyphs to distinct same-script characters absent from the payload, the relabelled wire parses to exactly the rules A(g) -> A(raw) and expansion commutes with A, so decode(relabel(w)) equals decode(w) for EVERY such A. Correctness is therefore independent of the search, and a search bug can only cost tokens, never corrupt a message. Empirically the X26 independent from-spec decoder runs against these wires UNCHANGED, which is the observable form of that lemma. The magnitude is large: on kb-article the parent assignment gives 612, the best of 300 random permutations gives 665, and a contiguous prefix of the pool gives 682, so the assignment itself is worth 53 to 77 tokens. The parent already captures most of that; what remains is found by a move class the parent inner loop does not use, namely PAIRWISE SWAPS, because once every good character is taken the only improving move is an EXCHANGE between two rules. A reassign-to-free-character search cannot express that and measures 0 on readme. The gain scales with rule count: openstack -18, git-numstat -13, find-listing -8, dump.sql -6, but only -1 on kb-article and 0 on readme. I report that distribution rather than averaging it away, because this is an ops-leaning gain and not the prose gain the mandate prefers. Two properties are load-bearing. First, DETERMINISM: the repo freezes now() at 0 under det mode because non-deterministic deadlines once produced different wires for the same input, so a wall-clock budget can never fire here; the search is bounded by a count of tokenizer EVALUATIONS instead, and restart randomness comes from a seeded mulberry32 PRNG keyed on the wire rather than Math.random. Three consecutive runs are byte-identical. Second, NO REGRESSION: if the search finds nothing better than the parent wire it returns that wire unchanged, so the codec is monotone against SYMPLOKE by construction. The contract is carried through untouched, because the braided SYMPLOKE contract names no glyph.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r4 = metathesisEncode(t, enc);
        const decoded4 = metathesisDecode(r4.wire, { stats: r4.stats, order: r4.order, undo: r4.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r4.wire, decoded: decoded4, oneChat: r4.messageTokens, note: `parent=${r4.parent}; order=${r4.order}; rules=${r4.rules}; wire ${r4.parentWireTokens}->${r4.wireTokens} (search ${r4.searchMs}ms); shapes=[${r4.shapes.join(' ')}]` };
      },
    },
    {
      key: 'syntomos', label: 'σύντομος SYNTOMOS (Feature-matched minimal instruction — X28. Every codec in this stack ships one fixed English contract, and on 20 of the 28 holdout lanes that contract is a constant 20 tokens: 12 percent of a short message and 3 percent of a long one. X28 measured every other lever and found it exhausted, which is what forced the attention onto the overhead. The coverage probe enumerated every repeated substring of kb-article and found ZERO with positive net profit. The relayout search was given 50 times the evaluation budget and returned a byte-identical wire. Tape-side factoring found zero profitable shared substrings. Reverting any single substituted occurrence never helped. Composing repeated glyph sequences found zero candidates. So the remaining slack is not in the dictionary at all, it is in the instruction, and the instruction is not a constant: it is a function of which features a given wire actually needs. SYNTOMOS therefore ships a LADDER of contract heads and selects the cheapest that covers the features present. The load-bearing feature is REPEAT. Expansion must be iterated to a fixed point if and only if some tape rule references another rule, and that is exactly detectable by counting glyph characters inside rule bodies, so SYNTOMOS detects it and drops the clause when it is absent. It also runs a DE-NESTING arm that flattens the tape when flattening costs no more than it retires, which turns a fixed-point expansion into a single pass; that is worth having independently of tokens, because transformers are known to degrade under deep in-context recursion. The head is spliced as a strict PREFIX REWRITE in front of the parent contract, never a reconstruction. An earlier draft re-synthesised the shape clause with a regex and silently DELETED the entire digit rule from dump.sql while still reporting a 28 token gain; the TypeScript round trip could not see it because the uncollapser reads its shape table from stats rather than from the contract text. Only the independent from-spec decoder, which is handed nothing but the message, catches that class of bug, and it is the reason the prefix rewrite is now the only permitted transformation. If the parent wording ever changes the code fails safe and keeps the parent contract intact. Result: a flat 3 tokens better than METATHESIS on every lane that has a tape, byte-exact, and monotone against METATHESIS by construction because the parent arm is always retained as a candidate in the tournament. Decode is unchanged SYMPLOKE, so no new syntax is introduced.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r5 = syntomosEncode(t, enc);
        const decoded5 = syntomosDecode(r5.wire, { stats: r5.stats, order: r5.order, undo: r5.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r5.wire, decoded: decoded5, oneChat: r5.messageTokens, note: `parent=${r5.parent}; rung=${r5.rung}; nested=${r5.nested}; denested=${r5.denested}; rules=${r5.rules}; msg ${r5.altMessageTokens}->${r5.messageTokens}` };
      },
    },
    {
      key: 'synkope', label: 'συγκοπή SYNKOPE (Overhead is the binding term, and the shape clause is the only part of it the tokenizer charges for — X29. X29 opened by attacking the one-token barrier five separate ways and every one of them came back empty: inter-glyph gap rules found 135 distinct gaps with a single repeat and a best delta of plus 2; injecting candidate rules scored against the true tokenizer found zero improving candidates on any lane; format-native references that lean on pretraining gravity, the Makefile and LaTeX idea, cost plus 1.00 token for every wrapper and blow a 3-glyph run up from about 1.75 tokens to 6.00; glyph-script choice turned out to be driven by pool size rather than by script, since Hebrew only wins because it has 22 characters and not 212; and glyph reassignment hill-climbing over 2862 swaps bought exactly 1 token. The wire is therefore exhausted and the only term left is the contract, which is paid once per message and decides whether a short message can be compressed at all. That is not a figure of speech: with the contract removed a naive extractor gets git-log-fuller from 143 to 130 and meeting-transcript from 472 to 385, which beats the full stack, and with the contract restored every one of those gains is eaten and the lane reverts to identity. The fixed cost is the binding constraint, not the grammar. The obvious move is then to shorten the instruction, and that is where the second negative lives: seven different contract heads measured against the four real tails the parent emits all cost the same number of tokens, because BPE merges put the instruct wording on a flat plateau. Rephrasing buys nothing. The one place that is NOT on that plateau is the shape clause, since it is the only stretch built from low-frequency material such as digit templates and the sentinel rule, and compressing it is worth 2 tokens on dump.sql. A cheaper 8-token variant exists and is deliberately NOT shipped, because it drops the fact that only caret-marked digit runs are reformatted, which is precisely the bug class that made X28 forbid re-synthesising the clause. SYNKOPE therefore applies literal substring rewrites one at a time, keeps each only if it strictly lowers the whole message, and fails safe by skipping any rung whose target text is absent. Decode is unchanged SYMPLOKE and the wire is byte-identical to SYNTOMOS, so the change is monotone against SYNTOMOS by construction and introduces no new syntax.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r6 = synkopeEncode(t, enc);
        const decoded6 = synkopeDecode(r6.wire, { stats: r6.stats, order: r6.order, undo: r6.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r6.wire, decoded: decoded6, oneChat: r6.messageTokens, note: `parent=${r6.parent}; rungs=[${r6.rungs.join(' ')}]; rules=${r6.rules}; contract ${r6.parentContractTokens}->${r6.messageTokens - r6.wireTokens} tok; msg ${r6.metathesisMessageTokens}->${r6.messageTokens}` };
      },
    },
    {
      key: 'tachos', label: 'τάχος TACHOS (Speed is the missing metric, and the fixed-cost threshold fallacy is the missing selection rule — X30. Two independent contributions. FIRST, speed. Instrumenting the tokenizer on a 3.4 KB prose encode showed 2,240,610 countTokens calls of which 2,190,308 were for strings under 24 characters and therefore took the early return that bypasses the chunk cache entirely; those short calls were 14.8 s of a 28.8 s encode, and only 98,806 of them were distinct, so the fast path was 95.5 percent redundant work. An exact memo keyed by the full string plus the encoding, which can only change timing and never a number, takes countTokens from 18.9 s to 5.6 s and the whole encode from 25.6 s to 13.8 s with a byte-identical message. A 25 second encode is not usable in everyday work and a 14 second one is merely slow, so this is the part of X30 that is a large win for a real user. SECOND, selection. The contract is a fixed tax of about 17 tokens paid once per message no matter how many rules the tape holds, so a greedy that tests each candidate against the current total demands that the FIRST rule alone retire the whole tax, and if the best single rule saves 5 tokens while five rules would save 25 it rejects rule one and never reaches the rest. This is measured, not hypothetical: on two fresh out-of-sample prose samples the priced greedy accepts zero rules and ships identity at 100 percent retention, while the same search with the tax waived finds 10 and 8 rules and 15 to 19 tokens of real redundancy. TACHOS therefore runs a second arm under a different objective, accepting any rule whose marginal wire gain is positive and only pricing the finished message at the end, and keeps whichever message is shortest. The arm is built from raw text with its own flat shape-free contract, because the parent contract describes the parent digit-shaped wire and borrowing it would state digit rules that do not apply, which is the same failure class as the X28 shape-clause deletion. Identity and the parent are both retained as candidates so TACHOS is monotone against SYNKOPE by construction. Verified byte-exact on all 12 fresh prose samples and it converts the two zero-compression lanes from no compression to some, which is the honest size of the win: the compression is small and the speed is the headline.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r7 = tachosEncode(t, enc);
        const decoded7 = tachosDecode(r7.wire, { stats: r7.stats, order: r7.order, undo: r7.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r7.wire, decoded: decoded7, oneChat: r7.messageTokens, note: `parent=${r7.parent}; winner=${r7.winner}; rules=${r7.rules}; bootstrapRules=${r7.bootstrapRules}; arms=${r7.arms.map(a => a.id + ':' + a.tokens).join(' ')}` };
      },
    },
    {
      key: 'heuresis', label: 'εὕρεσις HEURESIS (Discovery — X31. A search-budget codec, and the only X31 lever out of five that survived. SYNTOMOS builds its glyph alphabet by merging character pairs, and any set of disjoint merge pairs can be realised by many different pair-to-glyph assignments; the assignment is not cosmetic because it decides which substrings become glyph strings and therefore the whole tape. renderBest cannot try them all, so it ranks scripts by merge-edge count and keeps the top scriptTries, and sibyl.ts hardcodes that budget at 3, 2 and 3 across its three call sites — a constant nobody had ever tuned. Widening it is safe by construction because those sites keep a running best across the candidates they do try, so a wider budget cannot lose a candidate already found, only add one. The obvious prior is that the budget is irrelevant because edge count is a good proxy; measured, the gain does saturate almost immediately, with tries 3, 4, 6, 8, 12 and 16 giving identical wires on most lanes — but saturation is not zero, and on some lanes the densest scripts are the wrong ones. Eleven lanes measured, all byte-exact: find-listing 1281 to 1272, readme 655 to 652, prose-01 745 to 743, and eight lanes unchanged. Three improved, none regressed. Critically, higher is NOT better: at tries=8 ls-full-iso goes 373 to 374, because extra renders eat the shared search budget and starve the rule search downstream, so the script gain is more than cancelled. tries=4 is the measured saturation point, where the script search is complete but has not yet started to crowd out its neighbours. Cost is 5 to 25 percent more encode time on a search that already runs for tens of seconds. Four other levers were measured and rejected this turn and are recorded as negative space: memoizing the glyph-assignment evaluation, which is 27 to 70 percent of encode but whose true hit rate is only 0.6 to 2.5 percent so the memo is pure overhead and was reverted; raising the time budget to 20 s or 60 s, which changes nothing; widening the word and phrase rule grids, which reproduce the default exactly; and ungating the X30 bootstrap arm, which never wins outside its gate and costs 20 to 50 percent runtime. Greedy: no — it widens the candidate set of an existing greedy search rather than replacing the objective. Honest size of the win: small on tokens and concentrated on ops lanes, but free, general, regression-free and it costs the user nothing to adopt.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r8 = heuresisEncode(t, enc);
        const decoded8 = heuresisDecode(r8.wire, { stats: r8.stats, order: r8.order, undo: r8.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r8.wire, decoded: decoded8, oneChat: r8.messageTokens, note: `parent=${r8.parent}; winner=${r8.winner}; scriptTries=${r8.scriptTries}; rules=${r8.rules}; arms=${r8.arms.map(a => a.id + ':' + a.tokens).join(' ')}` };
      },
    },
    {
      key: 'euthynteria', label: 'εὐθυντηρία EUTHYNTERIA (The straightening; the audit of accounts rendered — X93. A search-allocation arm in the family of HEURESIS and OIKONOMIA. It changes no wire format, adds no rule class, writes no contract and emits no glyph. Its whole content is that the two search meters this repository gates by size are NOT ONE THING and must not share a factor. It buys a measured 1.14x on the seven large gated lanes and 1.33x on 21 small and mid lanes, at zero token cost, zero fidelity cost, and zero lanes worse. THE RECORDED FACT THAT TURNED OUT TO BE WRONG. X89 shipped a size-gated halving of both search meters and wrote into workmeter.ts that going further was unavailable: “0.25x identical message 18/29, 2.34x faster, but 11 lanes change, several for the worse (psql-output 244 to 268, ps-aux-real 1042 to 1066, apt-real 850 to 876, ls-l-real 1476 to 1493)”. That line is the only reason the shipped factor was 0.5. X93 read the receipt against the probe that produced it: bench/x89/budget29.ts lines 42-44 clear OMEGA_WORK_BUDGET and OMEGA_CHIRON_BUDGET ONLY on the mult===1 pass, and workBudgetFor returns an override verbatim when one is set, so the third setting read the SECOND setting as its base and multiplied again. The pass labelled x0.25 actually ran at x0.125 on both meters. The identical bug is documented in the header of bench/x89/rebalance.ts — “reading them inside the loop makes every multiplier compound on the previous pass instead of applying to the base” — and was fixed there but never re-checked here, because the number had already been promoted into a shipped constant. THE CORRECTION IS CORROBORATED BY A NUMBER, NOT ARGUED: bench/x91/order-probe.ts at work 0.125 / chiron 0.125 returns ps-aux-real = 1066 tokens, which is exactly the value X89 recorded under the label 0.25x. Two harnesses four turns apart agree on 1066 at 0.125. Lesson recorded in the module: a receipt promoted into a constant must be re-read against the probe that produced it. THE FIRST VERSION OF THIS ARM WAS FALSIFIED, AND THE FALSIFICATION IS THE ARM. Version one shipped a SINGLE factor 0.25 for both meters, on the strength of bench/x91/chiron-sweep.ts: 21 lanes, seven settings, every setting byte-identical, 1.85x. ps-aux-real.txt was not among those 21 lanes. Measured on the large lanes it gives 1042 -> 1053, PLUS ELEVEN TOKENS, still byte-exact. A budget bounds the SEARCH, not the VERIFICATION — tagstack consider() throws unless candidate.decoded === text — so the only failure available is a larger message, and that is the failure that happened. A uniform 0.25 therefore regressed a lane and did not ship. The 1.85x was never available: it was measured against a baseline that did not contain the lane that breaks. WHICH METER, WHICH IS THE ACTUAL DISCOVERY. bench/x91/meter-isolate.ts moves the two meters independently on the breaker lane. From work 0.25 / chiron 0.25 = 1053: cutting CHIRON again to 0.125 with work held costs +0 (1053); cutting WORK again to 0.125 with chiron held costs +13 (1066). The meters are not interchangeable and had never been measured as if they were. The work meter bounds ARIADNE glyph-assignment hill-climb, where a truncation changes which characters stand for which phrases and therefore how many glyph runs the tokenizer can swallow — a first-order effect on wire cost. The chiron meter bounds the rule search that decides the tape, whose candidate set already contains the parent rules, so a truncation returns best-so-far over a set that includes the answer it would have found: chiron binds at 100 percent of its allowance on every lane in every setting measured, INCLUDING at 8x the allowance (bench/x89/receipts/rebalance.json), with identical output. A meter that is saturated and insensitive is a meter that is over-allocated. X89 stated the opposite design goal explicitly — the gate was factored into one function “so that the two call sites below cannot drift apart, which is the property that made the X89 receipt readable as both meters in the first place”. Readability of a coupled constant is not evidence that the two things it scales behave alike. THE COUPLING WAS THE DEFECT. WHAT SHIPS. EUTHYNTERIA_WORK_FACTOR = 0.5, X89 measured value, UNCHANGED, because 0.5 is the value verified sufficient on 28 of 29 lanes and the value the size bracket was derived at. EUTHYNTERIA_CHIRON_FACTOR = 0.25, decoupled. Gate unchanged at 8 000 chars, deliberately not re-derived: X89 bracketed it between 6 751 (largest verified sufficient) and 10 692 (smallest verified insufficient) and ls-l-real, the one lane above it, is still the only lane in 29 whose wire moves when the WORK meter is halved — which the isolation result now explains, since work is the sensitive meter. ACCEPTANCE TEST, bench/x91/decouple-sweep.ts, run on the LARGE lanes precisely because the 21-lane sweep that missed the regression was a sweep of small and mid lanes. A sample that missed the one breaker must not be the sample that clears the fix. The control is the configuration X89 actually shipped (0.5/0.5) and it is required to reproduce committed numbers before anything else in the receipt is read. THE GUARD ITSELF HAD TO BE AUDITED: decouple-sweep.ts asserted 7 of 7, but its expectation table came from large-sweep.ts, the same function it calls, which makes that a tautology and not a control. bench/x91/control-audit.ts re-evaluates the same controls against receipts from different harnesses in different turns (frontier-runE.json for the gate, front3-runG.json for the shipped encoder) and the honest figure is 6 of 7 -- ps-aux-real 1042, code-ts 969, dpkg-l 673, json-pkg 681, node-help 862, kb-article 622 all reproduce both committed tiers, while apt-real is committed at 850 and the probe returns 886 on BOTH settings, because tagstackEncodeUncached is tagstackEncodeInner (tagstack.ts:580-582), the base without the X73/X74 chain, and on apt-real that chain is worth -36. The probe measured the pre-chain tier on one lane and reproduced it exactly; apt-real shipped tier is covered by run H pass 2, which calls the real shipped encoder. THE IDENTITY CLAIM IS UNAFFECTED: 7 of 7 lanes hash-identical between control and candidate. Rule this arm now carries: a control must be checked against a number the code under test did not produce, or it is not a control. The candidate then scores +0 tokens, 0 sha-differing, 0 inexact on all 7, at 1.14x. Together with the 21-lane sweep at 1.33x and 0 differing, the shipped configuration is byte-identical on 28 measured lanes. TWO FURTHER FALSIFICATIONS. (1) work 0.5 / chiron 0.1 is ALSO +0 on all 7 large lanes and on all 21, but it is SLOWER (1.12x against 1.14x): cutting chiron past 0.25 buys nothing, so 0.25 is a stopping point and not a tuning knob. (2) w.5c4 — the setting X90 recorded as the highest-information next test on the strength of 7 lanes at 1.71x with identical messages — CHANGES ps-ef.txt wire while leaving its token count at 315. Extending a 7-lane measurement to 21 killed it, and a token-count comparison would have reported identity for a message that moved. That is the third time this corpus has produced that divergence (X89: df-real, df-h) and the reason every score here is a SHA-256 of the complete message. METHODOLOGY RESULT WORTH MORE THAN THE WIN. Two harnesses disagreed about the same lane at the same nominal setting (1042 against 1053) and two explanations were tested before either was believed. bench/x91/order-probe.ts shows that setting OMEGA_WORK_BUDGET / OMEGA_CHIRON_BUDGET to exactly the resolved base gives the SAME tokens and the SAME message hash as clearing them, and that encoding a decoy lane first changes nothing: the override is faithful and there is no cross-lane state leak. The real cause was a STALE BUNDLE — large-sweep.mjs was built at 16:32:34 and workmeter.ts was last written at 16:33:48, so the two harnesses were running different factors while their labels agreed. Every probe in this arm now prints the resolved budgets it actually ran at, next to the label, which is the only durable defence against a pass that ran at a number different from the one its name claims. THE NEGATIVE RESULT. The obvious better design is a per-lane predictor choosing the budget from something cheap about the source. Three candidates were tested against bench/x89/receipts/budget29.json (29 lanes x 3 settings, both binding fractions recorded) and ALL THREE FAIL. Work-binding fraction does not predict identity: cue-sheet changed wire at workBind 44.1 percent while prices.csv did NOT change at 100 percent, and ps-real changed at 100 percent while ps-ef did not. Chiron-binding fraction is 100 percent on every lane in every setting including 8x the allowance, so it carries no information. Size does not predict identity at 0.125x: breakers span 293 to 10 692 chars and holders span 132 to 6 000, with df-h at 293 breaking while kb-article at 3 385 held. There is no cheap sound proxy, so the honest design is two constants, a size gate inherited from a real bracket, and per-lane hash identity verified by re-running both configurations in one interleaved process. THE COMPRESSION QUESTION, ASKED AND ANSWERED NO. Chiron binds at 100 percent everywhere, so it is the truncated meter, and raising it was the one budget change that could move a token count. Measured: identical tokens on all 21 small and mid lanes and on all large lanes swept, and slower on every one. Chiron truncation is not costing this corpus anything. Every setting tested this turn produced the same token count on every lane it did not regress: this is a speed arm and is reported as one, with no token win claimed anywhere. WHY IT CANNOT BREAK CORRECTNESS. Both meters count work, not time: workTick consumes one unit per score evaluation, and when the budget is spent the search stops climbing and returns best-so-far, so a smaller allowance cannot make it explore more. A budget bounds the SEARCH, not the VERIFICATION, and every arm re-verifies its own round trip, so the failure mode of a factor set too low is tokens, not fidelity. Byte-exact decode held on every lane at every setting measured, including the unsound 0.125x. Greedy: no. There is no search in this module at all; two constants are selected by bracket over an enumerated finite set of measured configurations. What they configure is greedy and documented there: ARIADNE assignment hill-climbs from a seeded start, and the chiron rule search keeps a rule only when it strictly lowers the scored message. Source article: none. Anytime search that returns best-so-far when a budget is spent is standard (Dean and Boddy 1988 is the usual citation), and 2026 work budgets LLM inference-time search explicitly — AnytimeReasoner (openreview jFaFCc5978), AnySearch (arXiv 2609.00813, Findings of EMNLP 2026, 39643-39665) and the Anytime Index metric (arXiv 2601.11038). Those are cited as the family, not as the source: they allocate a TOKEN budget for a stochastic reasoner and score expected accuracy, whereas this allocates a deterministic EVALUATION-COUNT budget for a lossless encoder and scores message identity by hash. The mechanism here is original to this repository and the discovery was made by auditing a prior turn probe for a bug a later turn probe had already documented. Time or CPU bound: CPU-bound, deliberately — the budget is counted in score evaluations, not milliseconds, so the same input consumes the same work on any machine, the emitted wire is machine-independent, and nothing in this module reads Date.now(). The speedup it produces IS a wall-clock measurement and is reported as one, comparable only within a single interleaved process because cross-process drift on this box is about 1.6x. Honest size: no tokens anywhere, 1.14x on the large gated lanes and 1.33x on 21 small and mid lanes, zero fidelity loss, zero lanes worse, and it corrects a wrong constant that had been load-bearing for four turns while retiring the coupling that made the constant wrong.', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        // ΕΥΘΥΝΤΗΡΙΑ emits the SAME wire as its parent by construction: it changes the
        // allowance the parent's search runs under, not the parent. The run therefore reports
        // the resolved budgets next to the wire, which is the durable defence against the bug
        // this arm exists to correct -- a pass that ran at a number different from the one its
        // label claimed. Both factors are printed separately because the whole content of X93
        // is that they are not the same number: work 0.5 (X89's verified value, unchanged)
        // and chiron 0.25 (decoupled). A receipt that prints one factor for two meters is the
        // readability that let the X89 claim go unchallenged for four turns.
        const r = heuresisEncode(t, enc);
        const decoded = heuresisDecode(r.wire, { stats: r.stats, order: r.order, undo: r.parent === 'identity' ? (w: string) => w : chironDecode });
        const a = euthynteriaAudit(t.length, workBudgetFor, chironBudgetFor);
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; arm=budget-allocation; gated=${a.gated}; workFactor=${a.workFactor} chironFactor=${a.chironFactor}; work ${a.workPreGate}->${a.workGated}; chiron ${a.chironPreGate}->${a.chironGated}; wire identical to parent by construction` };
      },
    },
    {
      key: 'timema', label: 'τίμημα TIMEMA (The price paid — X32. The contract is a token string and every prior turn priced it in English prose; this codec reprices it in notation. X29 measured seven rewordings of the contract head against the four real SYMPLOKE tails and found a flat plateau at 17 tokens for all of them, concluding that paraphrasing the head buys nothing because BPE merges put the instruct wording on a plateau. That result is real but it is a plateau of ENGLISH: all seven candidates were grammatical sentences, and a sentence needs a subject, a verb and an object to say what three characters can say. The head carries exactly one fact, that the item before the delimiter is a key and the item after it is its value, and notation says that as k=v, which is a single BPE token because it occurs constantly in source code, config files and URLs. So the move is not paraphrase but a change of register, prose to notation, and it is the one direction off the plateau X29 did not sample: 17 tokens becomes 12, and a second rung on the output clause, print result only to print only, takes it to 11. DECODABILITY IS VERIFIED, NOT ASSUMED. X28 left the compact rung disabled with the note that no live model could be run from the sandbox to check a reader still locates the glossary, and X32 ran the reader: a 192-token ops log was encoded to a 13-rule wire and the resulting message was then decoded by hand from the message text alone, reproducing the source byte for byte, recovering exactly the rule set the encoder installed. Measured on ten lanes across prose, ops, tables, SQL, CSV and non-English text: minus 6 tokens on ten of ten, zero regressions, every wire byte-exact, and no change to encode time. The lower fixed tax also moves the compression threshold for short prose from roughly 2000 characters down to roughly 1500. Three further levers were measured and rejected: repricing the rule-search tax, where the search pays a 38 to 40 token CHIRON prompt while the shipped SYNTOMOS contract costs 17, and correcting that gap in EITHER direction makes things worse, because the conservative tax acts as a regularizer that prefers fewer higher-value rules; notation for the digit shape clauses, worth 6 tokens on dump.sql but refused because X29 established that this clause is exactly where dropping a fact silently corrupts the bytes; and rule pruning, where dropping the 22 single-token phrase rules makes prose-01 sixteen tokens worse. Greedy: no, the rungs are kept only when they strictly lower the whole message, and the final arm choice remains an exact minimum over scored candidates. Time and CPU bound: yes, this codec costs zero extra search, it rewrites a string that already exists. Honest size: 6 tokens per message is small, but it is universal, free and regression-free, and it retires the last fixed cost that every prior turn had treated as a constant of nature.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r9 = timemaEncode(t, enc);
        const decoded9 = timemaDecode(r9.wire, { stats: r9.stats, order: r9.order, undo: r9.parent === 'identity' ? (w: string) => w : chironDecode });
        return { output: r9.wire, decoded: decoded9, oneChat: r9.messageTokens, note: `parent=${r9.parent}; winner=${r9.winner}; rules=${r9.rules}; contractRungs=[${r9.contractRungs.join(',')}]; contract ${r9.parentContractTokens}->${r9.messageTokens - r9.wireTokens} tok` };
      },
    },
    {
      key: 'oikonomia', label: 'οἰκονομία OIKONOMIA (The allocation — X33. Prior turns optimised what the wire says and treated the cost of finding it as somebody else\'s problem; this codec makes the cost the object. Three measurements came first. A CPU profile of a single prose encode showed countTokens at 32 percent of runtime, and instrumenting it showed why: 65,364 calls on strings of 24 characters or more, averaging 1,738 characters each, pushing 113 million characters through a pretokenise regex on a 3,370-character input, of which only 3,312 distinct strings — 94.9 percent redundant. X30 had memoised the short-string side of the same split and never measured the long side, because by call count the long side is three orders of magnitude smaller and therefore invisible. Second, syntomosEncode called metathesisEncode with no options object, and metathesis called symploke with none, so budgetMs, maxEvals, restarts, wordGrid and capGrid had been passed by callers since X28 into a void; the X28 and X31 budget nulls and the X32 grid null were measured with a knob wired to nothing. Re-run with a knob that reaches the code, the search budget is confirmed slack — sibyl at 300 ms and at 12,000 ms give identical output — but the configuration count is load-bearing and was never the thing under test. Third, and largest: timing SYMPLOKE\'s parents shows polytropos running four times on prose-01, 18.5 seconds of a 22.3 second encode, 83 percent of the total, where a reader of the code would expect one. The cause is the \'in\' shape order, which collapses shapes before the grammar runs and therefore owes a full parent re-run to every trial: the trials hand the parent genuinely different inputs, so they cannot be cached. X24 fixed that trial cap at 4 and nobody measured it. Measured across 33 lanes, capping at 1 trial is 2.09 times faster overall and loses 52 tokens out of 24,726, and the five lanes that lose are exactly the five lanes where \'in\' wins — a perfect correlation in both directions, which says the only question worth asking is whether to buy \'in\' trials at all. Prediction was tried and failed: the total shape-collapse count does not separate the classes, since find-listing collapses 240 items and needs \'in\' while aapl-2014.csv collapses 240 items and must not have it. So instead of predicting, OIKONOMIA buys one trial at a time and purchases the next only when the previous one paid, which is the right shape here because the trials are greedy and ranked by hit frequency: if the most frequent shape in the document will not pay for its own parent run, the rarer ones are being asked to pay the same price for less. One trial already reaches the four-trial answer on six of the eight lanes where the question arises, and the gate stays open on dump.sql, whose first trial does improve, all the way to 662. On the 33-lane measurement OIKONOMIA matches TIMEMA\'s tokens on 28 lanes and trails it by 2 to 24 on five, while running 2 to 4 times faster; it is pareto superior on time and equal-or-slightly-worse on tokens, and it says so rather than hiding the five. Decodability is unchanged and needs no new argument: the wire, glossary, tape and contract come from the same code paths as TIMEMA\'s, and any wire OIKONOMIA emits is a wire TIMEMA could have emitted — only the number of times the encoder is willing to re-run its own search differs. Greedy: no, every trial is scored against the real objective and kept only when it strictly lowers the whole message, and the final arm choice is still an exact minimum over scored candidates. Time and CPU bound: yes, bounding encoder effort is the entire content of this codec. Honest size: this is a speed win, not a compression win, and a user who needs the last 24 tokens on dump.sql should use TIMEMA.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => {
        const r = oikonomiaEncode(t, enc);
        const decoded = oikonomiaDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; inCap=${r.inCap}; inGate=${r.inGate}; contractRungs=[${r.contractRungs.join(',')}]` };
      },
    },
    {
      key: 'pyknosis',
      label: 'πύκνωσις PYKNOSIS (The condensation — X34. Every codec before this one compressed the same resource: the fact that some span of the text occurs more than once. This one compresses a different resource, and it is the one thing left once the repetition is gone — the decoder tokenizer charges different prices for different characters, and that price list can be arbitraged. Two measurements opened it. Splitting a full-stack wire shows the tape running at 2.20 to 2.50 characters per token against roughly 4.3 for English prose, and re-encoding the tape gains exactly nothing: 648 to 648, 509 to 509, 1511 to 1511. The residual repeat coverage is 0.0 percent on openstack and 0.4 percent on git-numstat, down from 76.3 and 61.5 in the raw text, so the dictionary has extracted every drop of exact repetition there is and the remaining 2.2 to 2.5 is the price of the alphabet, not of the search. Scanning for spans below 3.0 characters per token locates the badly priced material: hexadecimal payloads at 1.68 on openstack and 2.02 on dump.sql, versus nothing at all in kb-article or prose. o200k_base spends its long tokens on common English fragments and charges about one token per character for anything else, and random hex is the anything else at 1.740. The same random information spelled with the sixteen most mergeable letters is cheaper, because those are exactly the letters BPE has long tokens for: 2.201 on random hex and 2.40 on corpus hex, a 21 to 28 percent saving with nothing lost and nothing guessed, since a fixed sixteen-character substitution is information-preserving. The wire is shorter only because the vocabulary charges less for letters it knows. This is orthogonal to the other codecs because it works on content with zero repetition, which is precisely the content no dictionary rule can ever fire on twice. The alphabet was selected by hill-climbing over all 26-letter assignments, scored two ways that disagree — random hex prefers keaoinstrldcumzp at 2.460, real corpus hex prefers nothing stable — and settled by end to end measurement, where etaoinsrhldcumyp wins both lanes, minus 54 on dump.sql and minus 17 on openstack against minus 52 and minus 14. The lesson generalises: an alphabet that makes the run shortest is not always the alphabet that makes the message shortest. Two conditions are verified per run at encode time, never assumed. The run must be self-delimiting, and a closing delimiter would cost about one token per run, 176 tokens against a 398 token saving at 88 runs, so instead the encoder verifies that every run it re-spells is followed by a character outside the target alphabet — measured, all 88 on openstack are, including space times 62 and slash times 15, and all 26 on dump.sql are a quote — so consuming letters until a non-letter is exactly the true end. The marker must not occur in the source, so a free one is chosen from a candidate list. Both conditions reject the run and fall back to the parent untouched. The obvious refinement, re-spelling only the runs that individually pay, was measured and is wrong: dump.sql is minus 44 uniform and plus 37 selective, because selective remapping leaves the document half in one alphabet and half in another and destroys the regularity the grammar search depends on, so a uniformly re-spelled document lets the search find better rules and the whole is worth more than the sum of its parts. The per-run estimate is therefore used only as a weak gate to skip the second encode on documents with no hex at all, and the real decision is a measured end to end comparison that never ships a regression. Digit-only runs are explicitly not re-spelled, because bare digits already tokenize at 2.16 to 2.80, at or above what the letter alphabet achieves, and remapping them loses 49 tokens on find-listing and 164 on vix-daily. Measured end to end against OIKONOMIA on the full lane set, PYKNOSIS is minus 54 on dump.sql and minus 17 on openstack with every lane byte exact, and it is a no-op everywhere else at the cost of one regex scan. Greedy: no, the transform is accepted only when the measured full message is strictly smaller than the parent is, and the alphabet was searched against the real objective. Time and CPU bound: yes, the cheap gate bounds the second encode to documents carrying at least 150 re-spellable characters. Honest size: this pays on documents that carry hexadecimal payloads and does nothing on prose and digit-only tables, and it says so rather than claiming a general win.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = pyknosisEncode(t, enc);
        const decoded = pyknosisDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; pyknosis=${r.pyknosis}; hexRuns=${r.hexRuns}; hexChars=${r.hexChars}; est=${r.estimatedSaving}` };
      },
    },
    {
      key: 'syncope',
      label: 'συγκοπή SYNCOPE (The cutting short — X35. PYKNOSIS established that the decoder tokenizer can be arbitraged by re-spelling hexadecimal into the sixteen most mergeable letters, but it deliberately preserves the punctuation inside a run, because in general the encoder cannot know whether a dash belongs to the identifier or to the surrounding text. SYNCOPE measures what that caution costs and reclaims it where the caution is unnecessary. On the 36 request UUIDs of openstack-loghub-26.log, bench/x35/syn3.ts prices the same 32 hex digits two ways: 663 tokens with the dashes kept and 546 with them removed, a 117 token saving. The dashes cost twice over. Directly, each one is its own pretoken under the o200k pretokenizer, four tokens per identifier. Indirectly and worse, they fragment the re-spelled run, so instead of one 32-letter run that BPE can merge across, the encoder faces five runs of 8, 4, 4, 4 and 12 letters, and short runs merge badly. A dash inside a hexadecimal identifier is not information but format: the 8-4-4-4-12 grouping is fixed by convention, so the 32 payload characters determine the four dash positions exactly, and restoring them is a positional operation the reader performs by counting, with no base conversion and no carries. The obvious generalisation, eliding separators from any dashed token, is wrong, and the census in bench/x35/syn2.ts shows why. Scanning every lane for dashes inside hex-like runs, only openstack scores genuinely hexadecimal: 36 UUIDs contain at least one of a-f, while every date in dump.sql, find-listing and vix-daily-1990.csv and every page range in bibliography.txt scores zero. Those separators are not elidable, because TIMEMA and the shape system already compress dates far better than any re-spelling could and deleting their dashes would destroy that, so the transform requires a real hex letter before it will touch a run. That restriction is what keeps it honest rather than benchmaxxed: the rule is not dashes are free on this corpus, it is dashes inside a hexadecimal identifier carry no information, which is true of UUIDs, trace ids and content hashes in text this encoder has never seen. Disambiguation is by a dedicated second marker rather than by payload length, because the obvious length rule fails in practice — openstack carries 32-character request UUIDs alongside 32-character un-separated tenant ids, and a reader could not tell them apart — so elided payloads get their own marker and the reader never has to count to decide. Soundness mirrors PYKNOSIS: the marker must be absent from the source, and every elided payload must be followed by a character outside the target alphabet so that consuming letters until a non-letter lands exactly on the true end. The gate is the same honest measured one, the full message is encoded both ways and the shorter ships, so if the grammar reacts badly to the shortened runs the wire is byte-identical to the parent. Measured end to end, SYNCOPE takes openstack from 945 under OIKONOMIA and 928 under PYKNOSIS to 898, which is minus 47 against the pre-X34 frontier and minus 30 against PYKNOSIS, byte exact, while remaining a no-op on every other lane including dump.sql where PYKNOSIS still delivers its minus 54. Greedy: no, the shape is chosen by maximising measured saving over all candidate groupings and the transform is accepted only when the measured full message is strictly smaller. Time and CPU bound: yes, the transform runs after the cheap PYKNOSIS character gate, so the extra scan is bounded to documents that already carry at least 150 re-spellable characters. Honest size: this fires only on documents carrying grouped hexadecimal identifiers and does nothing on prose, dates or digit-only tables, and it says so.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = syncopeEncode(t, enc);
        const decoded = syncopeDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker, marker2: r.marker2, group: r.syncopeGroup });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; pyknosis=${r.pyknosis}; syncope=${r.syncope}; syncopeRuns=${r.syncopeRuns}; syncopeSeps=${r.syncopeSeps}` };
      },
    },
    {
      key: 'anadiplosis',
      label: 'ἀναδίπλωσις ANADIPLOSIS (The doubling back — X36. Every dictionary codec in this stack compresses the same resource, that some span of the text occurs more than once, and all of them are indifferent to WHERE the second occurrence sits. That indifference is their strength and also what they pay for: every rule must be defined in a glossary before it can be used, and the definition is charged against the saving. This codec compresses the resource the dictionary is worst at, a span that repeats immediately, because such a span needs no glossary entry at all, only a count. Where the dictionary writes a definition plus four uses, this writes ⟦4⇤17.240000,⟧ — one copy of the unit and a count of three characters. The mechanism is run-length coding applied at the span level rather than the character level, which is what makes it pay on text where no single character ever repeats. The measurement: scanning every lane for runs of identical adjacent fields finds 126 runs and 2520 characters on vix-daily-1990.csv and nothing anywhere else, and generalising the scan from fields to any adjacent repeated span and measuring end to end gives 1195 to 579 on vix, a 51.6 percent cut, and 940 to 925 on npm-ls, with every other lane unmoved. Orthogonality is arithmetic, not assertion: with u the token cost of the unit and k the number of adjacent copies, a dictionary rule replaces k times u tokens with u plus k, while a run-length span replaces them with u plus a small framing cost, so the two are equal at k equal to the framing cost plus one, and for any unit worth naming the run-length form wins whenever the copy is short-lived — a phrase that appears four times in a row and never again is exactly the case where a glossary entry is pure overhead. The dictionary pays a definition to buy reuse, and here there is no reuse to buy. This is confirmed by the parent, which has already run its full dictionary search, leaving the four copies of the price field standing in the tape: it is not that the search failed to notice them, it is that noticing them through a glossary is the wrong instrument. One implementation detail carries real weight and is recorded because it produced a genuine failure: the first version wrote the count after the unit and round-tripped on toy input, then blew up on real text with RangeError Invalid string length, because in a numeric corpus the digits of the count run into the digits that follow and the parser reads 12345 where 12 was meant. The shipped form puts the count first and the unit last, so the parser reads a bounded digit run to the first separator and then takes everything to the closing bracket as the unit, and the encoder guarantees no unit can contain a framing character by always slicing from the original text rather than from a string it has already rewritten. Selection is likewise the product of a measured failure: the first rule accepted any span whose elision exceeded six characters, which is a character-space estimate of a token-space cost, and it accepted two-character units that cost more to frame than they saved, giving plus 73 on dump.sql, plus 35 on find-listing and plus 24 on npm-ls. Scoring in tokens instead, and refusing any unit that costs a single token, turns all three to exactly zero while keeping the npm-ls gain. Decodability: the transform sits under the dictionary like the PYKNOSIS re-spelling and the SYNCOPE separator elision, so the wire is expanded first and the spans are undone last as a flat textual operation, and the entire obligation of the reader is one sentence appended to the contract — bracket N separator X bracket means X written N times. Expanding a span is a copy with a stated count, no arithmetic and no alphabet table. Greedy: no, spans are scored against the true objective, chosen greedily by best gain among non-overlapping candidates, and the whole transform is accepted only when the measured full message is strictly smaller than the parent is. Time and CPU bound: yes, the period is capped at 64 characters, the document at 60000, and the span count at 4096, so the scan is bounded work per character. Honest size: two of twenty measured lanes move, and the large one is a file whose OPEN, HIGH, LOW and CLOSE columns are identical on every row — a property of that synthetic export rather than of financial data generally, which is why the sibling lane aapl-2014.csv with genuinely distinct values is untouched. The mechanism is general and npm-ls shows it firing on ordinary material, but the headline number on vix should not be read as a claim about real market data. No lane regresses.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = anadiplosisEncode(t, enc);
        const decoded = anadiplosisDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker, marker2: r.marker2, group: r.syncopeGroup, framing: r.framing });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; pyknosis=${r.pyknosis}; syncope=${r.syncope}; anadiplosis=${r.anadiplosis}; spans=${r.anadiplosisSpans}; chars=${r.anadiplosisChars}` };
      },
    },
    {
      key: 'euteleia',
      label: 'εὐτέλεια EUTELEIA (The cheapness — X37. Every codec in this stack injects symbols into the wire that carry no information from the source, and every one of them was chosen once, at authoring time, by a COLLISION argument: pick something that cannot occur in real text so the reader can never mistake it for payload. That argument is sound and it is about safety, but the symbols were then priced as though choosing them were free, and they are not. The decoder tokenizer is byte-level BPE, so a code point that never earned a merge falls back to its raw UTF-8 bytes and costs roughly one token per byte. Measured on o200k_base in this repository, ASCII framing (N~X) costs 3.0 tokens, [N~X] costs 3.3, {N~X} costs 3.8, and the X36 choice ⟦N⇤X⟧ costs 8.8, because ⟦ ⟧ and ⇤ are three bytes each with no merges. The rarity that buys the collision guarantee is exactly the property the tokenizer charges for, and the two were never compared. EUTELEIA replaces convention with measurement in two places. The framing auction tries every collision-free framing, tokenizes the wire each one actually produces, and keeps the cheapest, so safety is preserved exactly and only the price changes. The clause auction observes that the contract clause is spliced in front of a sentence that already exists, so its price is the price of the junction and not of the clause alone; measured, the X36 clause is 10 tokens and an equivalent wording is 7, and every wording is scored by measuring the exact contract string it produces. Both auctions are gated on the real full message, so this codec can never be worse than ANADIPLOSIS, of which it is a strict superset: ANADIPLOSIS is EUTELEIA with the auctions disabled. Measured on vix-daily-1990.csv, the lane that carries 126 run-length spans, the message falls from 594 tokens under ANADIPLOSIS to 579, minus 12 from the framing auction and minus 3 from the clause auction, with the wire byte-exact and every other lane unmoved; encode time is unchanged or better, 165 seconds against roughly 200 for the parent alone, because only the winning framing is carried through the dictionary search. The obvious generalisation, repricing every control symbol in the stack, was run and is a null result, recorded here so nobody reruns it: substituting cheaper candidates for the tape markers section sign and pilcrow across ten lanes gives 0 on eight of them and 1 token on two, because those two characters are already single tokens in o200k_base and were chosen well, and substituting each tape glyph for sixty unused pool glyphs leaves the whole-wire token count invariant, so the one-token-per-glyph claim holds and there is nothing to win by reassigning them. The overcharge was real but local to genuinely rare multi-byte symbols, and the shipped stack contained exactly one. The byte-fallback floor this exploits is standard and documented in the Hugging Face tokenizer summary and named the encoding floor by arXiv 2610.01984 (October 2026), which measures underrepresented spans sitting at three tokens per character even at 64K vocabulary; the application, that a lossless encoder must auction its own control symbols against that floor rather than choose them by a collision argument, is original to this repository. Greedy: no, every framing is scored on the real wire it produces and every clause on the real contract it produces, and the transform ships only when the measured message is strictly smaller. Time and CPU bound: yes, the framing auction costs one extra scan plus one token count per candidate and only the winner is carried through the expensive dictionary search. Honest size: a small, universal, regression-free reduction on the lanes where ANADIPLOSIS fires and exactly zero everywhere else; it does not move prose and does not claim to.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = euteleiaEncode(t, enc);
        const decoded = euteleiaDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker, marker2: r.marker2, group: r.syncopeGroup, framing: r.framing });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; pyknosis=${r.pyknosis}; syncope=${r.syncope}; anadiplosis=${r.anadiplosis}; euteleia=${r.euteleia}; framing=${(r.framing||[]).join('')}; clauses=${r.euteleiaFramings}; spans=${r.anadiplosisSpans}; chars=${r.anadiplosisChars}` };
      },
    },
    {
      key: 'oura',
      label: 'οὐρά OURA (The tail — X38. Every numeric shape in this stack, the four fixed ones and the whole learned lattice, rests on one hypothesis: that the digit groups of a pattern have a CONSTANT width vector. SYMPLOKE scans for digit groups joined by a separator and rejects the shape outright the moment two matches disagree on any width. That rejection is what makes the collapse self-identifying, because a collapse is recognised by the length of its digit run, and a constant vector makes the collapsed length a constant, so a run of exactly eight digits is a date needs no per-run marker. The hypothesis is also false for a large and completely ordinary family of real numbers. A semantic version has three groups whose widths vary: 1.0.0, 22.1.1, 0.35.4, 4.1.17. Two of the three groups are one digit in some matches and not in others, so every shape is rejected and every dot is paid for at full price. The same is true of fixed-precision decimals with a varying integer part, of times carrying fractional seconds, and of any field where the trailing precision is fixed by convention and only the head grows. What is constant in all of them is not the vector but the TAIL. OURA relaxes the hypothesis from the whole width vector is constant to the width vector excluding the first group is constant, and pays for the relaxation by reading from the right: collapse 1.0.0 to 100, restore by taking the last one digit, then the last one digit before it, then everything that remains, and joining with a dot. Splitting from the tail is exact and total, because the suffix widths consume a fixed number of digits from the right, so whatever survives at the left is the head whatever its length; there is no carry, no base conversion and no arithmetic, and the reader counts characters off the right-hand end, which is the easiest direction to count in precisely because the suffix is fixed. The relaxation has a price. A constant-width collapse is recognised by length and needs no marker; a tail-anchored one has a variable collapsed length, so length alone no longer identifies it. OURA closes the ambiguity two ways and measures both: MARK puts a sentinel immediately before each collapsed run, costing one token per run, and PLAIN ships no marker and instead proves that no digit run anywhere outside the collapsed spans is long enough to be mistaken for one. Two guards keep the layer below safe: a candidate is only considered where the constant-width learner has already refused, so if the head width is constant SYMPLOKE owns the pattern and OURA keeps its hands off and the two never claim the same span; and no match may overlap a fixed-tier shape, which would otherwise be cut in half. Soundness is checked before anything is measured, the rewrite must be exactly invertible on its own, and the whole transform ships only when the measured full message is strictly smaller than the parent. Greedy: no, every candidate shape and both modes are scored on the real token count of the message they produce. Time and CPU bound: yes, the scan is linear per separator and k over seven separators and k in two to five, the same order as the lattice it extends, and only the winning shape is applied. Honest size: this fires only on documents carrying numeric fields whose trailing precision is fixed while the leading part varies, version strings above all, then fixed-precision decimals and sub-second times, and it does nothing on prose, on dates, or on uniform-width numeric tables, all of which SYMPLOKE already owns, and it says so rather than pretending otherwise.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = ouraEncode(t, enc);
        const decoded = ouraDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker, marker2: r.marker2, group: r.syncopeGroup, framing: r.framing, ouraShape: r.ouraShape, ouraMode: r.ouraMode, ouraSentinel: r.ouraSentinel });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.parent}; winner=${r.winner}; rules=${r.rules}; anadiplosis=${r.anadiplosis}; euteleia=${r.euteleia}; oura=${r.oura}; mode=${r.oura ? r.ouraMode : '-'}; matches=${r.ouraMatches}; seps=${r.ouraSeps}` };
      },
    },
    {
      key: 'apographe',
      label: 'ἀπογραφή APOGRAPHE (The register — X39. Every codec in this stack is a SUBSTITUTION codec: it finds a span and writes something shorter in its place, and the reader puts the span back. A substitution therefore needs a POINTER at the point of substitution, so every one of them pays at least one token per use — CHIRON a glyph, ANADIPLOSIS a count plus framing, SYNCOPE a marker, HEMERA a mark plus digits. That is not a law of compression, it is a law of substitution, and it stops holding when the POSITION of a value is already determined by the document. A record set is a matrix with two coordinate systems, the field order inside a line and the line order in the file; a reader that is told the shape of the matrix gets both coordinates for free, and a column whose values are predictable need not be written at all. APOGRAPHE writes one 9–16 token header naming, per lifted column, a one-step predictor of the value above: above (repeat the line above), colM (copy column M of the same line), days and workdays (the next calendar day or the next weekday, so Friday advances by three), and +b (the number above plus b, re-rendered at the same digit width, which is what keeps user_0007 exact). Everything after that costs ZERO tokens per row. A line whose value breaks the model is simply written in full, and a full line RESETS the state, so the wire is self-synchronising and the encoder never enumerates, quotes or indexes exceptions. The reader disambiguates by arithmetic, not by markers: the header declares the full arity n, a line with n fields is literal, a line with n − L fields (L lifted columns) is modelled, and any other count is copied. Columns are chosen by greedy forward addition against the measured TOKEN count of the transformed text, and the result ships only if the whole one-chat message is strictly smaller than the parent ANADIPLOSIS message, so no lane can regress. Measured this turn, byte-exact, inside the same process as its parent: aapl-2014.csv 1452 → 1151 (−301, −20.7%), vix-daily-1990.csv 582 → 409 (−173, −29.7%), psql-output.txt 322 → 289 (−33), with every other lane of the seventeen unchanged because the plan is refused or the gate does not clear. This is the mechanism the columnar-database literature already ships as frame-of-reference and delta encoding with patching (Abadi, Madden and Ferreira, SIGMOD 2006; BtrBlocks, SIGMOD 2023; ALP, SIGMOD 2024), and the honest new part is only the wrapping: no schema, no tool, no system prompt, one header line that an ordinary chat reader executes, and a token-measured decision about whether it is worth writing at all. Greedy: the encoder is greedy (forward addition, one column-predictor at a time) but every candidate is scored on the real token count and the whole transform is gated on the real message. Time and CPU bound: yes, at most arity rounds of at most arity × six short candidate transforms plus one extra parent encode of the transformed text, which is cheaper than the parent encode of the source on every lane where it fires. Honest limits: prose does not move, ragged record sets are refused, and dates are Gregorian YYYY-MM-DD only.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = apographeEncode(t, enc);
        const decoded = apographeDecode(r.wire, { stats: r.stats, order: r.order, undo: apographeArmOf(r.wire) === 'tape' ? chironDecode : (w: string) => w }, { alphabet: r.alphabet, marker: r.marker, marker2: r.marker2, group: r.syncopeGroup, framing: r.framing });
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.apographeParentTokens}; apographe=${r.apographe}; lifts=${r.apographeLifts.map(l => (l.col + 1) + ':' + l.model.kind).join(',') || '-'}; header=${r.apographeHeader || '-'}; modelled=${r.apographeModelled}; literal=${r.apographeLiteral}; delta=${r.messageTokens - r.apographeParentTokens}` };
      },
    },
    {
      key: 'metron',
      label: 'μέτρον METRON (The measure — X40. Every predictor APOGRAPHE inherited is RELATIVE: `above`, `colM`, `days`, `workdays` and `+b` all read the line above, and each one therefore pays a state, a reset, and a format rule. METRON replaces the relative predictor with an ABSOLUTE one: `colN=lin:V/i,S` says the field on source line j is V + (j − i)·S rendered in V\'s exact format, and `colN=clock:V/i,S` says the same for a wall-clock reading in seconds. Nothing is carried from line to line, so a literal line changes nothing for any other line, an error cannot propagate, and there is no state to reset. The header carries a SAMPLE value, not a format: the reader parses V with the same rule it applies to every other field (optional sign, digits, optional decimal point, leading and trailing non-digit text) and recovers the decimal count, the zero padding, the leading spaces and the unit suffix for free, which is exactly what `+b` cannot express and why `40.0 s `, `**-12.5%**` and `[00:02:05]` are now liftable at all. The renderer REFUSES when a value would widen the integer field, so a column can never silently change shape; refusal means the line goes literal. Two header specs and two clause families are added; the line/arity state machine, the header grammar and the self-synchronising literal rule are APOGRAPHE\'s, imported rather than re-implemented, which is why the APOGRAPHE red team is re-run in the same turn (43/43, plus a new 39-test METRON suite with a 200-table seeded fuzz). New measurements are byte-exact and inside the same process as the parent: psql-output.txt 322 → 245 (−77, −23.9%), cue-sheet.md 184 → 164 (−20) on the clock family, prices.csv 226 → 214 (−12), every other lane unchanged. It also fixes a planner artefact that the fixed clause cost created: greedy on the measured total cannot cross a clause that costs more than one column is worth, so METRON additionally re-runs the same greedy scoring the WIRE alone and keeps the better measured total — the plan for markdown-table.md (four 2.5 s ramps) existed all along and the old search could not see it. Related work is real and old: frame-of-reference and delta coding with exceptions (Abadi, Madden and Ferreira, SIGMOD 2006), ALP\'s decimal scaling and exception vectors (SIGMOD 2024), BtrBlocks — all block-relative and all needing a schema; the honest new part is the sample-as-format declaration, the absolute generator in a self-describing one-message wire, and the clock unit implied by the format. Greedy: yes, forward addition, now with a wire-scored second pass, every candidate scored on the real token count and the whole message gated against the parent. Time and CPU bound: one extra template fit per column per round, no extra parent encode. Honest limits: prose does not move; a column whose values are not an arithmetic progression in a single fixed format is refused; the clause costs ~55–60 tokens, so small tables cannot pay for it.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = metronEncode(t, enc);
        const decoded = metronDecodeResult(r);
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `parent=${r.apographeParentTokens}; metron=${r.apographe}; lifts=${r.metronModels.join(',') || '-'}; header=${r.apographeHeader || '-'}; modelled=${r.apographeModelled}; literal=${r.apographeLiteral}; delta=${r.messageTokens - r.apographeParentTokens}` };
      },
    },
    {
      key: 'typos',
      label: 'τύπος TYPOS (The impress — X41. Every codec in the chain before this one reads a line and asks what its FIELDS contain: METRON lifts a column, APOGRAPHE lifts a neighbour, the substitution chain lifts a word. TYPOS reads a POPULATION of lines and asks what its lines do NOT contain. A record set — `apt list --installed`, `ps aux`, `ls -l`, a find listing, an application log — is a small alphabet of separator-free literal strings interleaved with narrow value slots, repeated on line after line. TYPOS infers that alphabet itself, with a longest-common-interior-block search over the lines plus exact skeleton clustering (`cellSignature`), picks a separator that occurs in NO line at all, and emits `⟨lit0<d>lit1<d>…litk⟩<d>s<sep><d>pR6L3R2…` where the mask is the literals and the runs are the row/literal pattern. The body is then COLUMNAR, not row-major: each of the (k − L) unlifted slots becomes ONE line of its values joined by a single separator character, followed by every literal line in source order. De-interleaving is the mechanism — the values of one mask slot across 120 rows are a homogeneous sequence, which is the shape a tokeniser\'s dictionary and repetition block were built for, whereas the same 120 values interleaved with skeleton text on every line are not. The reader re-splits by the declared separator, re-interleaves by the run pattern, and verifies the value count against the row count on every column, so a wrong mask cannot decode to a plausible line; anything it cannot re-parse it returns untouched. Exactness is checked on the real wire inside `typosEncode` before the parent is allowed to see it, and the whole message is then gated against the parent encode of the source. Greedy: yes — forward addition of one literal at a time, then a real parent encode of the transformed text decides. Time/CPU: one LCS induction pass per lane (O(lines × depth)), and exactly ONE extra parent encode; a 3 000-token lane costs 0.2 s for the plan and ~200 s for that encode, which is the honest cost of not trusting a proxy. Related work, real: the mask is the `printf`-format / log-template idea measured at scale by Drain (He, Zhu, He, Lyu, ICSE 2017) and surveyed by Landauer et al. (2023); the de-interleaving is a column store (Abadi, Madden, Ferreira, SIGMOD 2006); exact pattern discovery is LZ77 (Ziv, Lempel, 1977) restricted to a small literal alphabet — and, unlike every log-template system in that line, the template here is emitted into the same message, not stored in a separate schema or system prompt. Honest limits: it fires only on repeated record sets; prose has no repeated skeleton and never fires; a lane whose lines share no separator-free literal of length ≥ 3 is refused; and on lane sets that the parent\'s own column and dictionary codecs already handle, the measured gain after the parent re-encode is small or zero.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = typosEncode(t, enc);
        const decoded = r.typos ? typosDecode(r.wire) : t;
        return { output: r.wire, decoded, oneChat: r.messageTokens, note: `in=${r.inTokens}; out=${r.messageTokens}; typos=${r.typos}; rows=${r.typosRows}; literals=${r.typosLiterals}; header=${r.typosHeader || '-'}; models=${r.typosModels || '-'}` };
      },
    },
    {
      key: 'kannabos',
      label: 'κάνναβος KANNABOS (The grid — X42. Every structured codec in this stack parses a record set by SPLITTING ON A SEPARATOR CHARACTER, which is why X39 recorded the space-aligned table as "the largest unaddressed ops shape" and APOGRAPHE refuses `df -h`, `ps aux`, `kubectl get pods`, `ls -l`, `docker ps` outright. KANNABOS reads the source as CHARACTER OFFSETS instead of fields: it records every maximal non-space run with its exact span, then tests each column position for a single anchor shared by the rows — `Ln` the cell starts at character n (left-aligned), `Rn` it ends at character n (right-aligned numbers), `Tn` the cell is the verbatim rest of the line n spaces after the previous cell (this is what keeps a NAME or COMMAND with spaces inside the grid instead of forcing the row out of it). With the grid established, four things become possible that the parent cannot do: (1) the padding is REGENERATED, never transmitted, because an anchor plus the previous cell fixes every space count; (2) a column becomes a RUN LIST, which is strictly cheaper than the parent\'s per-occurrence substitution — 42 marks of `0.0` versus one run; (3) a column becomes a GENERATOR: METRON\'s `lin`/`clock` imported, plus a new COMPOUND template that splits a value into literal and digit runs and gives each digit run its own affine law, and an optional PERIOD per field (`s%M`, applied modulo M) because a round-robin IP block steps at two different rates and no single affine law can fit it — measured: the pod IPs in kubectl break a single step list at row 8 (`10.244.0.88` then `10.244.1.99`), and per-field periodicity is what took that lane from unbuildable to 414 wire tokens; so `2d0h→3d1h`, `10.244.1.11` and `a0003` are expressible where METRON explicitly refuses them (a column whose values are not an arithmetic progression in a single fixed format is refused), and where `lin` cannot widen `40G→100G` because its renderer refuses to change the integer field; (4) a column becomes a DICTIONARY or a fixed-width concatenation, whichever MEASURES cheaper. Every choice is rendered and measured on o200k, never estimated, and the header delimiter is auctioned the same way (a `␟` between two values costs ~2 tokens; a newline costs ~1 — that single measurement moved this codec\'s wire by 30% and is recorded in bench/x42/septest.ts). The wire is one self-describing message: `⟨k¦spec…¦p runs⟩`, then a block per column, then the literal lines; the contract is generated FROM the plan so it names only the anchors and codecs that this wire actually uses (53–72 tokens on the real lanes measured this turn, against 94–123 for four clearer phrasings I measured and rejected), and the header row is EJECTED from the grid when it conforms to the anchors — `NAME READY STATUS` otherwise enters every column value list and poisons every generator, which is what turned kubectl from 737 to 414 wire tokens. Exactness is structural, checked twice: the transform is decoded back to the source BEFORE the parent sees it, and again AFTER the parent round-trip, and the whole message is gated against the parent on the source. Related work, honestly: fixed-width framing is as old as Hollerith cards and COBOL copybooks, but every one of those systems REQUIRES the copybook, and columnar stores require a schema (Abadi, Madden & Ferreira, SIGMOD 2006, doi:10.1145/1142473.1142548); the contribution here is inferring the field boundaries from offsets alone and emitting the grid as data in the same message a reader executes. Greedy: yes — per-column codec choice by measured cost, and a search over (columns, delimiter, header-ejection) whose plans are compared on their rendered token count. Time/CPU bound: grid inference is milliseconds; the gate costs exactly one extra parent encode. Honest limits: it fires only on repeated multi-column line structure; measured on real material captured this turn: `df -h` 146 against the parent 250 (fires, −41.6 %), `kubectl get pods` 301 against 340 (fires, −11.5 %), while `ps -ef` 414 vs 315, `ss -tan` 319 vs 209 and `ls -l /usr/bin` 510 vs 375 are REFUSED at the gate and pass through untouched. The payoff comes from columns that are DISTINCT but PREDICTABLE; where the cells are merely redundant, the parent span substitution already charges one mark for a whole repeated run and wins.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = kannabosEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `in=${r.inTokens}; out=${r.messageTokens}; kannabos=${r.kannabos}; ${r.notes}` };
      },
    },
    {
      key: 'archetypon',
      label: 'ἀρχέτυπον ARCHETYPON (X44. Two exact line-patch folds behind one gate. PARAMETRIC: the message names a canonical public text the reader already knows verbatim — Write the standard MIT License; line 3 is X — and carries only an LCS line patch for the differences; the codebook is the weights, not an in-message table, and the from-memory decode is verified on disk. SELF-CANON: the fully in-band, genuinely new mechanism — a long block that is a NEAR-duplicate of an earlier block is replaced by one ⟦a-b|patch⟧ reference that copies wire lines a..b and applies order-independent n=text line replacements; no weights, no catalogue, no tools. Every patch is an exact LCS diff re-applied to the template before shipping; a clause auction measures 3-6 wordings on the live o200k counter; the residual goes to apographeEncode so the codec composes with the shipped frontier. Gates: G1 real-wire decode, G2 chain round trip, G3 independent CPython reader, G4 an actual LLM hand-decode of the emitted MIT message from the message text alone, G5 M < apographeEncode(text) so identity is the shipped frontier and no lane regresses. Greedy: no — catalogue/span enumeration, exact LCS diff, measured minimum over arms. Time/CPU: bounded O(catalogue x anchors x L^2) plus one frontier encode of the smaller residual. Measured: lic-mit 223 -> 38 (frontier 223, ANAGNORISIS 41), exact; 10/88 real LICENSE files fold; 0/31 shipped lanes false-fire. Honest ancestry: the open-world resource is ANAGNORISIS (Z45); ARCHETYPON adds the general LCS line patch, self-canon near-duplicate folding, the clause auction and frontier composition, and beats ANAGNORISIS by 3 tokens on the measured lane.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = archetyponEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: r.notes };
      },
    },
    {
      key: 'synkrisis',
      label: 'σύγκρισις SYNKRISIS (X45. Word-canon comparison: align a short public canonical license on a whitespace-invariant word stream, emit unique old→new phrase edits plus per-line word counts and sparse indent repairs; rewrap is carried separately from lexical changes. Multi-copy arm: replace several exact canonical blocks that differ only in one declared line with a list of hole values and one exact separator. Both are self-describing one-chat JSON messages; the reader uses its own memory of the named standard public text, no system prompt/skills/retrieval. Every candidate is decoded by the library reader and emitted only when byte-exact and strictly below ARCHETYPON prior-best one-chat M. Greedy: no — catalogue/anchor enumeration, LCS phrase extraction, exact round-trip gate, then live o200k minimum. Time/CPU: bounded 50 public text templates × ≤800² word-LCS cells per anchored candidate; wall time is dominated by the inherited frontier gate. Measured one-chat M on the recorded corpus: BSD-3 Django 296→228, NumPy 301→262, Go 282→217, pandas 331→259; BSD-2 HTTPie 309→265; six-MIT THIRD-PARTY-NOTICES 129→80. Prose/ops: no gain claimed; the Periodos→APOGRAPHE composition was measured and lost its gate. Honest ancestry: public-canon codebook is ANAGNORISIS (Z45), and the line-level fold is ARCHETYPON (X44); SYNKRISIS adds word alignment, explicit layout side stream and repeated-template slot lists, not a new public-canon claim.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = synkrisisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; arm=${r.arm}; parent=${r.parentTokens}; exact=${r.decoded === t}` };
      },
    },
    {
      key: 'bifront',
      label: '◁ BIFRONT (X46 candidate: two-ended path suffix factoring. If at least four non-empty rows all end in slash- or backslash-containing path fields with a non-empty shared right suffix, remove that suffix from every path and state it once in-band; then run SYNKRISIS. The source-class predicate and inverse are checked before accepting the transform. The final contract-plus-wire is re-counted under the selected BPE encoding and must be byte-exact and strictly shorter than SYNKRISIS on the original input; otherwise the parent message is returned unchanged. Distinct from DENDRON/ELLEIPSIS prefix factoring. Greedy: deterministic longest-common-suffix scan, not a search over suffix sets. Time/CPU: O(text length) local scan plus one baseline and one transformed SYNKRISIS encode. No win is claimed until a real lane passes the complete-message gate.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = bifrontEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentTokens}; exact=${r.decoded === t}` };
      },
    },
    {
      key: 'tagstack',
      label: 'TAGSTACK (X47 candidate: in bounded, well-nested XML/HTML-style markup, replace explicit end tags with a collision-checked one-token marker and restore the exact name from the stack top. The in-band contract now specifies the tag scan, quotes, comments, CDATA, PIs, declarations, HTML voids, raw-text elements, and SVG/MathML scope. Encodes the transformed document with APOGRAPHE. It measures direct complete-message costs for SYNKRISIS, eligible BIFRONT, KANON, AKOLOUTHIA-2, APOGRAPHE, DIASTEMA, and eligible METRON/HEMERA; comparator failure throws rather than weakening the gate. Emits only on exact reconstruction and a strict win over that same-source minimum; otherwise returns the measured best parent. This is a relevant in-band frontier, not a registry-wide tournament. Greedy/search: deterministic stack scan and bounded one-token marker scan; no global optimality claim. Prior art: XMill (2000) and HTML-aware compression already use shared end-tag tokens; TAGSTACK is not claimed as a new compression primitive. The registry exposes the complete contract-plus-wire message, not just the payload.',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = tagstackEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentCodec}:${r.parentTokens}; syn=${r.synkrisisParentTokens}; mode=${r.mode ?? '-'}; pairs=${r.pairs}; exact=${r.exact}; frontierComplete=${r.frontierComplete}` };
      },
    },
    {
      key: 'diorthosi',
      label: 'DIORTHOSI (X69: independently patch lines or line substrings of a base document in a literal LF---LF separated series of equal-line-count versions; full in-band JSON contract. Exact reconstruction and strict complete-message TAGSTACK+SIBLING gate. Per-line token-greedy choice between whole-line and prefix/suffix patch; no global search; bounded source 80,000 UTF-16 code units and 128 versions. Time: linear scan plus tokenization and inherited CPU-bound frontier; no whole-call time cap. Prior art: version-control delta encoding; this is a narrow application, not a new primitive. Native LLM reliability unverified.)',
      family: 'exact', fidelity: 'exact', deep: true,
      run: async (t, enc) => { const r = diorthosiEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; candidate=${r.candidateTokens}; parent=${r.parentCodec}:${r.parentTokens}` }; },
    },
    {
      key: 'probole',
      label: 'προβολή PROBOLE (X67: repeated multi-line frame projection for canonical JSON. Every mechanism in the stack substitutes at the point of use, so APOGRAPHE\'s law holds — a per-use cost of at least one token — and a grammar therefore pays about one glyph per key per record forever. PROBOLE emits one record\'s frame ONCE with `~` slots and projects it onto its instances, then lists the values slot-major so a constant column collapses under the in-band `*<k> <v>` run rule and the parent sees adjacency it can use. Domain is exact and narrow: the document must be regenerable as JSON.stringify(JSON.parse(text), null, unit) plus at most one trailing LF, which is verified byte for byte before anything else; keys may not contain `~`; only contiguous same-shape runs of at least 3 records inside one container are projected; all runs share one child depth. The composed candidate is PROBOLE -> the SAME measured frontier on the envelope, priced as one complete message against the source frontier, and it is emitted only when the envelope restore is byte-exact and the complete message is strictly smaller. Greedy: runs are ranked by a character proxy and admitted one at a time only while the measured envelope strictly falls; the emission decision is the complete-message gate, not the planner. MEASURED NEGATIVE (bench/x67): exact and self-gating, but on the two real JSON lanes fully gated it LOSES — GitHub labels +239 (1639 vs 1400) and GitHub commits +255 (3822 vs 3567) — because the parent grammar binds a key to the prefix of its value, so a record\'s keys are context, not overhead. Prior art: json_compress / compress-json crates and libraries do key-catalogue + columnar-table + string-catalogue lossless JSON packing, and column stores are decades old; no new compression primitive is claimed. Time/CPU: planner is O(source chars) plus one frontier encode of the envelope; the inherited frontier dominates and has no wrapper-wide cap.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r: any = proboleEncode(t, enc);
        return {
          output: r.message, decoded: r.decoded,
          note: `${r.notes}; exact=${r.exact}; frontierComplete=${r.frontierComplete}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; probole=${(r as any).probole}` };
      },
    },
    {
      key: 'engramma',
      label: 'ἔγγραμμα ENGRAMMA (X68: the TAGSTACK+SIBLING frontier with its repeated sub-encodes remembered. This is a SPEED codec, not a compression mechanism, and it is registered so that its dominance is measured on the same axis as everything else rather than asserted. The emitted complete message is byte-identical to TAGSTACK\'s by construction — same contract, same wire, same parent — so it adds exactly 0 tokens; it removes wall clock by replaying an identical (codec, encoding, options, text) sub-encode instead of searching for it again and by replaying the exact counted work the original search spent, so the deterministic work meter and every later budget decision in the epoch are unchanged (the X67 soundness bug). Bounds: 256 entries, 64 KB source cap, minimum 2000 work units to be worth storing, 4 MB retained key characters, OMEGA_ENGRAM=0 kill switch; hits, misses, stores, skips, evictions and replayed work are counted. Greedy: exact-match memo, no search. Time/CPU: cold-process measurements 1.04x-1.40x (psql-output 17.3s->14.9s, metrics.tsv 72.6s->64.8s, kb-article 6.2s->4.4s, unified-diff 6.68s->6.44s) and warm-cache 1.39x-2.54x; every arm decodes byte-exactly and reports the same message digest. Prior art: memoisation of a pure function (no citation claimed). MEASURED HONEST BOUND: this turn found no token reduction, and the report records why (see bench/x68/REPORT.md section 5) rather than shipping a relabelled speed-up as one.',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = engrammaEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `contract=0 parent=${r.parentCodec}:${r.parentTokens} hits=${r.engrammaStats.hits} misses=${r.engrammaStats.misses} replayedWork=${r.engrammaStats.replayedWork} sibling=${r.engrammaSiblingMessage ? r.messageTokens : '-'} exact=${r.decoded === t}` };
      },
    },
    {
      key: 'fotar',
      label: 'FOTAR (X65: exact frequency-ordered aliases for repeated BPE-token surface fragments; the literal alias map and decoder clause are in-band, and the mapped stream is encoded by APOGRAPHE. This is a readable adaptation of established dictionary/token-frequency coding, not a global novelty claim; VERITAS and related dictionary codecs are close stack prior art. Bounded deterministic planning ranks repeated token surfaces by a character-mass proxy and keeps at most the top 96; the proxy and direct FOTAR-only count do not decide emission. The final alias candidate is restored exactly, composed through APOGRAPHE, directly counted as the complete contract+table+parent message, and emitted only if strictly below the exact same-source TAGSTACK+SIBLING frontier; otherwise return that measured parent. Caps: 80,000 UTF-16 code units, 96 alias candidates; inherited parent/frontier search has no wrapper-wide time cap. No native LLM decode is claimed.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r: any = fotarEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; exact=${r.exact}; frontierComplete=${r.frontierComplete}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; fotar=${r.fotar}` };
      },
    },
    {
      key: 'json-escape-fold',
      label: 'JSON-ESCAPE-FOLD (X66: in valid JSON strings, fold only lowercase \\u003c, \\u003e, \\u003d, \\u0026, and \\u0027 to their literal ASCII characters, preceded by a collision-free in-band private-use marker. The marker rule restores the exact original escape spelling; all other escapes and source bytes remain unchanged. Compose with the transformed TAGSTACK+SIBLING-TEMPLATE frontier and price the full transform contract plus complete parent message against the same-source current frontier; emit only on exact restoration and a strict token win, otherwise return the measured parent. Bounded to 80,000 UTF-16 code units; scanner is O(n), JSON.parse validation is O(n), and inherited parent/frontier runs dominate with no wrapper-wide time cap. This is a narrow syntax transform, not a global novelty claim. Native LLM decoding is unverified.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r: any = jsonEscapeFoldEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; exact=${r.exact}; frontierComplete=${r.frontierComplete}; escapes=${r.replacements}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; applied=${r.jsonEscapeFold}` };
      },
    },
    {
      key: 'reprise',
      label: 'REPRISE (X64 speed lane: bounded encoder-only LRU memo for exact complete TAGSTACK frontier results. Identical source + encoding + OMEGA_DET/work/chiron budget controls returns the previously verified TAGSTACK message; it adds no wire syntax, contract, or decoder requirement. Different source/configuration is a cache miss. Only exact complete results are admitted; ≤50,000 source chars, ≤8 entries and ≤500,000 retained characters; LRU eviction. This is a repeated-input runtime speed optimization, not a new compression transform or universal speed claim. The output remains the in-band TAGSTACK message.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = repriseEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentCodec}:${r.parentTokens}; exact=${r.exact}; memoized TAGSTACK output` };
      },
    },
    {
      key: 'sibling-template',
      label: 'SIBLING-TEMPLATE (X47 candidate: on bounded, well-nested XML-compatible explicit-tag markup, detect a run of at least three adjacent same-name siblings with an identical exact byte skeleton and at least two text-only child slots. Emit the skeleton once, preserve every raw slot value and the exact inter-record separator, and restore records in order from a collision-free in-band macro. The complete contract-plus-wire is priced through APOGRAPHE and must strictly beat TAGSTACK’s same-source measured current-frontier output; otherwise return that exact parent. Greedy/search: deterministic traversal chooses the run with the largest raw-token proxy gain; the proxy never decides shipping. Time/CPU: parse scan is O(n) under a 100,000-character cap; cumulative shape/serialization/proxy work is ≤1,000,000 weighted character-and-node units; then one current-frontier tournament (unless supplied by caller) and one APOGRAPHE encode of a transformed candidate. Prior art: XMill and XML structure/data compressors already factor structure and values; no new general compression primitive is claimed. The registry exposes the full message.',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = siblingTemplateEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentCodec}:${r.parentTokens}; records=${r.records}; slots=${r.slots}; exact=${r.exact}` };
      },
    },
    {
      key: 'nest',
      label: 'NEST (X48: recursive sibling-tree templates. For a bounded, well-nested XML/HTML-style document, identify consecutive sibling subtrees with identical exact tag topology; recursively place each varying opening-tag byte string or inter-child text segment into an in-band slot, emit the literal tree skeleton once, and transmit the slot rows plus exact join bytes. Candidate round-trip is checked after APOGRAPHE, then its complete contract + wire must strictly beat both TAGSTACK’s measured same-source frontier result and SIBLING-TEMPLATE; otherwise return the cheaper parent. Greedy/search: no — bounded enumeration of eligible sibling runs, ranked by raw proxy gain; the complete-message token count alone decides emission. Time/CPU: parse O(n), n≤100,000 UTF-16 code units, ≤50,000 nodes and depth≤128; tree/row construction ≤2,000,000 weighted character/node units, ≤256 candidate runs, ≤512 slots; one transformed APOGRAPHE encode plus the inherited parent measurements. Prior art: XML structure/data compressors and tree grammars already factor repeated structure; no new general compression primitive is claimed. Repository novelty is recursive nested-tree factoring beyond SIBLING-TEMPLATE’s text-only direct children. LLM-native exact decoding is not externally verified.',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = nestEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentCodec}:${r.parentTokens}; records=${r.records}; slots=${r.slots}; depth=${r.depth}; exact=${r.exact}` };
      },
    },
    {
      key: 'atx-release',
      label: 'ATX-RELEASE (X50: on valid UTF-8/LF-or-CRLF text up to 100,000 code units, if at least three level-two ATX headings end in ` (YYYY-MM-DD)` and no other line would collide with the marker-free inverse, replace `## TITLE (YYYY-MM-DD)` by `TITLE YYYY-MM-DD`. The one-chat contract restores the omitted frame after parent decode. It first prices the complete DAEDALUS-transformed candidate against complete AKOLOUTHIA-2 on the source; if it fails, return that exact AKOLOUTHIA-2 message because AKOLOUTHIA-2 is a member of the X49 TAGSTACK parent set. Only a candidate below AKOLOUTHIA-2 runs the full same-source TAGSTACK runtime-parent set plus SIBLING-TEMPLATE, and it emits only on a strict exact win; a completed rejection returns the measured best parent, while an incomplete full gate fails closed to AKOLOUTHIA-2. This is a local Markdown transform, not a registry-wide tournament or a new compression-theory claim; adjacent prior art includes parser-aware/format-aware compression and this repository’s EPAGOGE/STIGME. Greedy/search: deterministic line scan, global collision refusal, exact complete-message gates. Time/CPU: one AKOLOUTHIA-2 source parent plus one transformed DAEDALUS candidate normally; full frontier only after the necessary-condition precheck; capped at 100,000 UTF-16 code units; deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = atxReleaseEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; rows=${r.rows}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'diptychon',
      label: 'DIPTYCHON (δίπτυχον, two-panel tablet; X52: canonical hexdump re-rendering. A hexdump (od -t x1z, xxd, hexdump -C) prints every byte twice — as hex and as an ASCII panel — plus an offset that is just 16 times the line index. That frame is not repeated text (grammar codecs price each fresh gutter), not a vertical column law, and not a SYLLOGISMOS dependency between data fields: it is a second encoding of the same values under a fixed external convention, i.e. value-derived rather than position-derived like GRAMMA/KLADOS layout regeneration. DIPTYCHON infers the rendering parameters from the text (format, offset radix/width/base incl. od -A x/o/d/n, xxd grouping/case/decimal offsets/NUL autoskip, hexdump -C spacing, * squeeze lines, final offset line; X53 variants: plain od -t x1/-t x2 with no ASCII panel, and xxd -i-style C byte arrays with inferred items-per-line/indent/separator/prefix), extracts the bytes, verifies a byte-identical re-render of the whole input, and only then strips the frame: data lines become compact hex (space-separated pairs or one continuous hex string per line, whichever tokenizes cheaper), squeezed runs expand to repeated lines, other lines pass through verbatim, and the contract states the rendering once so a stock LLM re-renders the dump from one chat message. The reduced text is coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2 and APOGRAPHE; the complete candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source (both TAGSTACK runtime-parent members, so losing to either is decisive) and then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, or the measured best parent is returned. This is not a registry-wide tournament. Greedy/search: a small deterministic format-candidate set arbitrated by whole-input byte-exact re-rendering (a wrong guess can only refuse, never emit); compact form by direct token count; emission is a measured gate. Prior art: hexdump reversibility (xxd -r) is as old as the tools and "canonical hex+ASCII display" is util-linux terminology; no new compression primitive is claimed, only the verified one-chat LLM-re-renderable realization with a frontier gate, in a stack with no prior hexdump mechanism (grep xxd/hexdump/gutter = 0). Time/CPU: CPU-bound; planner is linear (caps 2,000,000 code units, 300,000 lines); inherited parent/frontier encodes dominate and have no wrapper-wide cap, so this entry is deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = diptychonEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; format=${r.format ?? '-'}; compact=${r.compact ?? '-'}; dataLines=${r.dataLines}; bytes=${r.totalBytes}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'taxis',
      label: 'TAXIS (τάξις, arrangement in ranks; X53: derived columns in space-aligned tables, restored by exact re-alignment. SYLLOGISMOS deletes functionally-dependent columns only where field boundaries are explicit (delimited tables); the aligned ops output pasted into chats daily (ps aux, top, df) has boundaries only as column geometry, and its redundant columns use relation shapes SYLLOGISMOS cannot express: ps %MEM is 100×RSS/total-memory truncated to tenths with the total solved from the rows as an exact rational interval (X51-verified 59/59, re-verified on every ps lane in X53), top %MEM is the rounded form, df Use% is ceil(100×Used/(Used+Avail)). TAXIS infers the geometry from the text alone — header-word anchors, per-column L/R alignment, per-transition minimum gaps, push-right-whole on overflow (the rule that survives procps overflow rows) — accepts it only if re-rendering the whole block from bare cells is byte-identical, searches derived columns (fitted-total percent trunc/round, percent-of-column, ceil-share A/(A+B), exact binary arithmetic at the target scale) verifying every row in BigInt rational arithmetic, then ships the original header plus single-space rows without the derived columns, stating the derivations and the alignment rule once in-band. Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source (TAGSTACK runtime-parent members) and then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: geometry is a bounded deterministic aligns DFS with gaps then uniquely determined, arbitrated by byte-exact re-render; relations bounded per column; drop set greedy by net saving with the true rendered clause priced, acyclic; emission is the measured gate. Prior art: functional-dependency/semantic tabular compression (SPARTAN; SQUISH; DeepSqueeze SIGMOD 2020; Blitzcrank VLDB 2024; redundancy-ranked FD discovery arXiv:2601.10130) is bit-level and delimited; no new compression primitive is claimed, only the verified one-chat realization on inferred alignment geometry — SYLLOGISMOS\' documented whitespace boundary, crossed. Time/CPU: CPU-bound; planner caps 200,000 code units, 20,000 lines, 40 columns, 20M cell evaluations; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = taxisEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; rules=${r.rules.length} [${r.rules.map(x => x.kind).join(',')}]; rows=${r.rows}; cols=${r.cols}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'syndesmos',
      label: 'SYNDESMOS (X61: repeated Markdown inline-link destination interning. For supported single-line inline links with simple labels and HTTP(S) destinations, count exact repeated destinations; replace only repeated URL spans with numbered in-band references, preserving every other byte. The URL table and inverse rule live in the same message. Narrow patterns are skipped; marker collisions refuse. Markdown reference links and URL dictionaries are established prior art; no global novelty claim. Repository-scoped delta: syntax-aware exact raw-text inverse and complete-message pricing, not new source-coding theory. Parent-code by DAEDALUS; emit only on strict exact win against the same-source TAGSTACK runtime-parent frontier plus SIBLING-TEMPLATE; otherwise return the measured winner. Greedy/search: deterministic repeated-target count and first-seen IDs; final token price decides. Time/CPU: O(n+m), capped at 120,000 UTF-16 code units and 20,000 links; DAEDALUS and parent-frontier runs have no wrapper-wide time cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = syndesmosEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.comparison}; parent=${r.parentCodec}; urls=${r.urls}; links=${r.eligibleLinks}/${r.linkCount}; candidate=${r.messageTokens}; frontier=${r.frontierTokens}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'eirmos',
      label: 'EIRMOS (εἱρμός, a stringing-together/chain; X60: string-template (concatenation) column elision for delimited tables. The stack already has raw literal+field concatenation in SYLLOGISMOS (up to two sibling fields), whole-field case transforms, and JSON object templates in PARADEIGMA. EIRMOS adds a distinct composition absent from those codecs: per-slot string transforms INSIDE a multi-source concatenation (e.g. lowercase-initial({first}) + lowercase({last})), plus up to three slots, bounded seed segmentation, and exact row exceptions for delimited tables; it does not claim generic concatenation as novel. EIRMOS fits a template of 1\u20133 same-row source columns with literal separators and small transforms (verbatim, lowercase, UPPERCASE, capfirst, initial, lowercase-initial/UPPERCASE-initial, first2, first3) by bounded segmentation search over seed rows, verified on every row (\u22643 exceptions verbatim); case transforms require ASCII-only cased letters so the reader\u2019s notion of lowercase matches the encoder\u2019s; pure copies (APOGRAPHE) and \u226464-distinct single-source transforms (SYLLOGISMOS lookup) are refused to their owners; \u22644 drops, sources never dropped. The derived values are near-unique per row, so dictionary/grammar parents pay full price \u2014 on the published generated-data finance-demo fixture the drop is worth 4,234 raw tokens before a 71-token contract; records are not live people. Reader obligation: join the stated pieces per row \u2014 string work, no arithmetic. Reduced text coded by the cheapest measured exact parent (DAEDALUS, AKOLOUTHIA-2, APOGRAPHE); candidate must beat AKOLOUTHIA-2/APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: bounded deterministic segmentation + exhaustive per-row verification; greedy drop admission by true contract+reduced tokens; emission is the measured gate. Prior art: fitting genus is FlashFill-style string-transformation synthesis from examples (Gulwani, POPL 2011; BlinkFill et al.), built to fill cells in place; for fitting a template to elide the column and teach it in-band for one-chat LLM regeneration, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 64 columns, 60M work units; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = eirmosEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'bathmos',
      label: 'BATHMOS (βαθμός, a step/degree/rank; X59: partition-window column elision for delimited tables. Every table dependency in the stack is row-local (SYLLOGISMOS arith/lookup, ZYGON weighted sums, SYZYGIA affine twins), column-local (APOGRAPHE/METRON generators, ATHROISMOS recurrences), an edge sum (KEPHALAION) or a symmetry (ISOSKELES) \u2014 none can state a law whose value depends on the OTHER ROWS of its partition: a league position, a percentile, a quartile bucket, a share of the group total. Those are SQL window functions (RANK/DENSE_RANK/ROW_NUMBER/PERCENT_RANK/CUME_DIST/NTILE, value/SUM(value) OVER (PARTITION BY \u2026)) exported into everyday CSVs by every BI tool. BATHMOS fits exact BigInt-rational window laws per (target, source, partition): competition/dense/ordinal rank (sort key one numeric column or an exact ratio A/B \u2014 points-per-game; ordinal ties broken by up to two extra keys then original row order), percent-rank, cumulative distribution (\u00d71 or \u00d7100 at the printed scale), NTILE buckets (SQL balanced or ceil convention; optionally text labels), and share = source/SUM or source/MAX over the partition. Partition is the whole table or one categorical column; \u22643 exception rows ship verbatim; ordinal fits whose primary key ties cover >50% of a partition are refused as file-order counters in disguise (METRON/APOGRAPHE own those). Sources and partition columns are never dropped; \u22644 drops; plain/German rendering. Reader obligation: sort or sum each stated group (KEPHALAION-grade arithmetic plus an ordering; a slip is one cell except inside a sort). Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: bounded deterministic enumeration with exhaustive per-row verification; greedy drop admission by true contract+reduced tokens; emission is the measured gate. Prior art: window functions are SQL:2003 machinery and order statistics are classical; the functional-dependency compressors (SPARTAN, DeepSqueeze SIGMOD 2020, Blitzcrank VLDB 2024) are row-local, and for stating a fitted window law in-band for one-chat LLM recomputation, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 64 columns, 120M work units; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = bathmosEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'rhizoma',
      label: 'RHIZOMA (X62: tree-listing indentation canonicalization; exact, deep, whole-frontier gated)',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = rhizomaEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.comparison}; parent=${r.parentCodec}; elidedNBSP=${r.elidedNbsp}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'alphafold',
      label: 'ALPHAFOLD (X63: in-band alpha-equivalent code-block template plus identifier bindings; exact, deep, whole-frontier gated; no global novelty claim)',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = alphafoldEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.comparison}; parent=${r.parentCodec}; templates=${r.templates}; refs=${r.references}; planMs=${r.planMs}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'zygon',
      label: 'ZYGON (ζυγόν, balance-beam; X58: weighted-sum (exact linear-law) column elision for delimited tables. The {terms x coefficients} grid of same-row linear laws, unions read from source: (1 term, fitted coefficient) is SYLLOGISMOS scaleK; (n terms, all coefficients \u00b11) is KEPHALAION rowsum/headsum; (2 terms, one binary op) is SYLLOGISMOS arith; (n terms, fitted rational coefficients) was empty \u2014 and it is where gradebooks, portfolios and cost rollups live: a weighted Final (0.01\u00b7survey + 0.02\u00b7dba + \u2026 + 0.5\u00b7exam_avg; the X58 GWU lane verifies 36/36 with weights printed in its own lead row), league points (3\u00b7wins + draws), portfolio day value (\u03a3 shares\u00b7price), GPA numerators, even the plain average (\u00bd,\u00bd), which SYLLOGISMOS cannot state either. ZYGON solves exact BigInt-rational weights by normal equations over all rows (least-squares averages the target\u2019s print-rounding down so weights snap to the generator\u2019s clean decimals) with singularity-guided column elimination for collinear sources (played = wins+draws+losses), optional intercept, decimal-snap candidates re-verified per row under the stated rounding mode at the printed scale, \u22643 exception rows shipped verbatim, equal weights grouped in the contract (0.01\u00d7({a}+{b}+{c}) \u2014 shorter and lighter to execute). All-ones weights are refused (KEPHALAION owns them), single-term laws refused (scaleK), constant sources excluded (collinear with the intercept). Up to 4 drops, sources never dropped, plain/German rendering, pre-header lead rows (spreadsheet weights rows) supported with verbatim lead-cell restoration. Reader: stateless grouped weighted sum per row (KEPHALAION with coefficients; slip = one cell). Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: exact linear algebra (bounded terms/rows) + exhaustive per-row verification inside; greedy drop admission by true contract+reduced tokens; emission is the measured gate. Prior art: linear/arithmetic functional dependencies (Kossmann et al., VLDB Journal 2022, DOI 10.1007/s00778-021-00676-3) and bit-level linear-model column stores; for rational weight-vector fitting with grouped natural-language formulae taught in-band for one-chat LLM recomputation, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 64 columns, 120M work units; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = zygonEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'syzygia',
      label: 'SYZYGIA (συζυγία, a yoking/conjugate pair; X57: affine-twin elision with \u00b11-ulp residual correction for delimited tables. The affine map y = a\u00b7x + b between two COLUMNS (a\u22601, b\u22600) is expressible by no union member read from source: SYLLOGISMOS arith is one binary op and cannot chain, scaleK has no intercept, METRON lin puts the slope on the row index, APOGRAPHE int adds a constant only vertically. Dual-unit exports live in exactly that corner (temp_c/temp_f, wind_mph/wind_kph, pressure_mb/pressure_in in every WeatherAPI-style dump; \u00b0C/\u00b0F/K triples; calibrated sensor pairs). Measured twist: APIs round each twin independently from one hidden exact value, so round(1.8\u00b7printed_C + 32) disagrees with printed_F by one last-place unit on 15-45% of rows (38/124 on the X57 lane) — the twin is not redundant, but its whole information beyond the affine law is a ternary rounding residual. SYZYGIA fits (a, b, rounding mode) in exact BigInt rational arithmetic so every residual lies in {-1, 0, +1} ulp, drops the target column, and ships one residual character per data row on a \u00a7N line under the reduced table; exactly-affine pairs (conversion tables) ship no line. Up to 8 drops, sources never dropped, plain and German rendering. Reader: stateless per row multiply-add + \u00b11-ulp nudge (scaleK-class burden; no carried state). Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: per ordered pair, (a,b,mode) candidates from exact two-point rational fits and decimal roundings are verified over all rows with the \u22641-ulp bound (reader-burden-aware constant pricing among verified fits); drops added greedily by true contract+reduced tokens; whole-input restore arbitrates. Prior art: approximate functional dependencies (Kivinen-Mannila g3; Top-k AFD discovery arXiv:2605.24925) bound violating-TUPLE counts for auditing; for fitted affine twins with a \u00b11-ulp residual alphabet taught in-band for one-chat LLM recomputation, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 64 columns, 120M work units; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = syzygiaEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'isoskeles',
      label: 'ISOSKELES (ἰσοσκελής, equal-legged; X56: symmetric-square triangle elision for delimited tables. Every table dependency in the stack is row-local, column-local, or one-step: same-row functions (SYLLOGISMOS binary arith, TAXIS), above/index/same-line-copy predictors (APOGRAPHE {above, col, days, workdays, int, lin, clock} — union read from source), driven recurrences down a column (ATHROISMOS), n-ary sums across a row or down a column (KEPHALAION). None reaches across the diagonal: in a symmetric square (distance matrices, correlation matrices, adjacency/similarity matrices) cell (i,j) equals cell (j,i) — a 2-D transposition isometry no one-step predictor can express, since `col` copies within one line and `above` looks one line up, while the mirror lives in an arbitrary other row AND other column; half of every such table ships twice. ISOSKELES detects a delimited square block (optional header row, optional label column, optional all-empty trailing padding — the pandas to_csv square shape), verifies string-exact symmetry pair by pair (<=6 exception pairs and >=95% symmetric; exceptions stay verbatim), blanks the strictly lower triangle — plus the diagonal when it is one constant string (distances "0", correlations "1.000000") stated once in the contract — and has the reader refill each blank from its mirror across the diagonal, by row/column names when header names equal the label column, else by block coordinates. The reader only copies; there is no arithmetic and no carried state — the lowest-risk reader obligation in the table family. A neat special case measured this turn: when header names equal the label column, the square INCLUDING header row and label column (32x32 for a 31-city matrix) is itself string-symmetric, so the labels also elide. Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: neither greedy nor heuristic — the shape space (3 delimiters x header on/off x label 0/1 x diagonal-constant on/off) is searched exhaustively, symmetry verified exactly, candidates ranked by the true rendered contract plus reduced-text tokens, whole-input restore arbitrates; emission is the measured gate. Prior art: storing one triangle of a symmetric matrix is classical numerical practice (BLAS/LAPACK packed symmetric storage, UPLO conventions); for detecting string-exact transposition symmetry in an arbitrary delimited file and eliding a triangle under an in-band natural-language mirror rule executed by a stock LLM, honestly none. Time/CPU: CPU-bound; planner O(rows x cols + n^2) under caps (400,000 code units, n<=500); inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = isoskelesEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'kephalaion',
      label: 'KEPHALAION (κεφάλαιον, the main sum/total; X55: aggregate elision for delimited tables. SYLLOGISMOS arithmetic is strictly binary (A+B, A-B, A×B, A÷B, 100A/B, A·K — its rule union read from source), APOGRAPHE/METRON predict from above or index, ATHROISMOS integrates down a column; none can state an n-ary aggregate: a Total column that is the sum of many fields of its row (TT = AA+AF+...+Other over 13 region columns; Active = Confirmed - Recovered - Deaths), or a Total row whose cells are the sums of their columns. KEPHALAION fits exact BigInt-decimal aggregates — rowsum (subset of >=2 term columns, empty=0), headsum (head - sum of subset), and colsum (one aggregate row, first/last/labelled, per-cell verified) — allows up to 3 exception rows shipped in the contract (real reports carry adjustments), supports plain and German (1.234,56) rendering with target rescaling, composes a rowsum drop with a colsum blanking when both verify, and has the reader recompute the sums. No carried state: each value is an independent sum, so an arithmetic slip damages one cell only (contrast ATHROISMOS). Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source, then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Greedy/search: subset fitting exhaustive for <=16 term columns (2^k, multi-row pruning, largest-first), contiguous-ranges fallback beyond; aggregate rows verified per cell; ranking charges the true rendered contract; whole-input restore arbitrates; emission is the measured gate. Prior art: functional/order dependency theory (Kossmann et al., VLDB Journal 2022, DOI 10.1007/s00778-021-00676-3; FDX, SIGMOD 2020) and SQL window aggregates as the producing operation; for exact aggregate elision taught in-band to a stock LLM, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 40 columns, 80M work units; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = kephalaionEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'athroismos',
      label: 'ATHROISMOS (ἀθροισμός, a gathering/accumulation; X54: driven-recurrence column elision for delimited tables. Every table dependency in this stack is same-row (SYLLOGISMOS/TAXIS), above-only (APOGRAPHE above/int/days), index-based (METRON lin/clock), or a same-row copy (APOGRAPHE col) — APOGRAPHE\'s predictor union is the complete list. None can state a balance column: y_i = y_{i-1} + credit_i - debit_i, a first-order recurrence driven by other columns of the same row, whose digits are fresh every row. ATHROISMOS detects exact running accumulations — one signed driver or a credit/debit pair, a stated starting value, empty driver cells as 0, exact BigInt decimal arithmetic at the columns\' uniform scale, plain or German (1.234,56) rendering — allows up to 3 exception rows whose printed values ship in the contract and re-anchor the chain (real statement fixtures contain deliberate balance breaks), drops the column, and has the reader re-integrate it downwards. Reduced text coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2, APOGRAPHE; candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source (TAGSTACK runtime-parent members) and then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, byte-exact, else the measured best parent is returned; not a registry-wide tournament. Reader caveat, measured not hidden: the reader carries state down the column, so an arithmetic slip changes digits silently (exceptions re-anchor); blind-decode receipts in bench/x54/. Greedy/search: exhaustive bounded discovery (targets × drivers × cum1±/cum2) with exact per-row verification and an exception budget; ranking charges the true rendered contract; whole-input restore arbitrates; single-drop v1; emission is the measured gate. Prior art: functional/order dependencies are database classics (survey: Kossmann et al., VLDB Journal 2022, DOI 10.1007/s00778-021-00676-3) and FD compressors are cited under SYLLOGISMOS; for driven-recurrence elision taught in-band to a stock LLM, honestly none. Time/CPU: CPU-bound; planner caps 400,000 code units, 20,000 rows, 40 columns, 60M cell evaluations; inherited parent/frontier encodes dominate with no wrapper-wide cap, so deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = athroismosEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'syllogismos',
      label: 'SYLLOGISMOS (X51: verified functional-dependency column elision for delimited tables. Where a whole column is an exact function of sibling fields on every row \u2014 same-row decimal arithmetic (+, -, *, /, 100*A/B at exact or fitted scale with a discovered rounding mode; a fitted short multiplier A*K), text assembly (constants + up to two fields), a split part, letter case, a finite lookup shipped in the contract, a row-to-row difference, or the next row\u2019s value \u2014 the column is deleted and the dependency is stated once in-band; the reduced table is coded by the cheapest measured of DAEDALUS, AKOLOUTHIA-2 and APOGRAPHE. Verification is exact BigInt-rational arithmetic plus byte-identical CSV rendering (scales, quoting) on every row. Constant and duplicate columns are deliberately excluded: APOGRAPHE and KOLUMN already own those. The candidate must beat AKOLOUTHIA-2 and APOGRAPHE on the source (both TAGSTACK runtime-parent members, so losing to either ends the matter) and then the full TAGSTACK + SIBLING-TEMPLATE frontier strictly, or the measured best parent is returned; this is not a registry-wide tournament. Greedy/search: bounded deterministic relation enumeration per column, then greedy acyclic drop-set selection by net column token mass (a dropped column is never a source); no joint optimum is claimed. Prior art: functional-dependency / semantic tabular compression is established (SPARTAN; SQUISH; column dependency, TCS 387 (2007) 273-283; DeepSqueeze, SIGMOD 2020; Blitzcrank, VLDB 2024), all bit-level with arithmetic coding; the claim here is only the bounded, exact-text, one-chat realization with a frontier gate. Time/CPU: CPU-bound; planner caps 100,000 code units, 10,000 rows, 32 columns, 30M cell evaluations; the inherited parent/frontier encodes dominate and have no wrapper-wide cap, so this entry is deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = syllogismosEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; comparison=${r.comparison}; parent=${r.parentCodec}:${r.parentTokens}; drops=${r.drops.length} [${r.drops.map(d => d.kind).join(',')}]; candidate=${r.candidateTokens ?? '-'}; candidateExact=${r.candidateExact ?? '-'}; exact=${r.exact}; fullFrontierMeasured=${r.fullFrontierMeasured}` };
      },
    },
    {
      key: 'kolumn',
      label: 'KOLUMN (X49: bounded rectangular, unquoted delimited tables only. Preserve the literal header and frame; encode each column as literals, a constant, an identical earlier column, a period-p value cycle, UTC ISO date or second timestamps with fixed millisecond steps, fixed-scale signed deltas, cyclic signed deltas, or an arithmetic progression. It emits only after byte-exact reconstruction and a strict complete o200k message win over the same-source runtime TAGSTACK parent set plus SIBLING-TEMPLATE; otherwise it returns the measured best parent. This comparator is not a registry-wide tournament. Greedy/search: per column, bounded enumeration of eligible descriptors, selected by exact o200k wire cost; then compare direct and APOGRAPHE-composed messages, with the full-message gate deciding emission. Prior art: column stores/frame-of-reference coding, Gorilla timestamp/delta coding, and PForDelta-style integer deltas; no new compression primitive is claimed. Time/CPU: planner caps at 100,000 characters, 10,000 data rows, 32 columns, and period 64; there is no wrapper-wide CPU/time cap because the inherited full-frontier search dominates. Metrics.tsv took 371.789 s in the recorded run, so this entry is deep-audit-only.',
      family: 'exact',
      fidelity: 'exact',
      deep: true,
      run: async (t, enc) => {
        const r = kolumnEncode(t, enc);
        return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens,
          note: `${r.notes}; parent=${r.parentCodec}:${r.parentTokens}; candidate=${r.candidateTokens ?? '-'}; exact=${r.exact}; applied=${r.applied}` };
      },
    },
    {
      key: 'diastema',
      label: 'ΔΙΆΣΤΗΜΑ DIASTEMA (Interval — X43. A `find -printf`, `stat`, `ls --full-iso` or `tar -tv` listing carries a WIDE NUMERIC TOKEN on most lines — 24 digits and 6 separators for a nanosecond timestamp — and nothing in the frontier chain collapses it: the residual census on a real 120-line listing shows the final wire is 40% DIGIT tokens. DIASTEMA decomposes the value into its DIGIT MASK (every digit run replaced by # of the same length) and one arbitrary-precision integer, transmits the mask ONCE, and then sends only the SIGNED INTERVAL from the previous participant. The reader keeps a running value, adds the interval, and renders it back into the mask by writing the decimal digits, left-padded with 0 to the total digit count, then filling the # runs left to right. That is exact by construction and needs no calendar, no time zone, no locale and no rounding: 10-digit nanosecond fractions, 4-digit years, 1-digit counters and 19-digit epoch stamps are the same case, and a 30-digit value is as exact as a 6-digit one (BigInt, not a millisecond integer). The envelope is DECIMAL because it was measured: the same interval stream costs 505 o200k tokens as signed decimals, 626 as base-36 and 563 as base-62 — BPE packs digit runs densely and letters sparsely, so the obvious wide alphabet loses. The lines that carry an interval are named by a RUN-LENGTH LINE PATTERN (R120L1), not by a per-line marker glyph, so a 120-line run costs six characters once. Every choice is measured on rendered tokens, and the whole message is gated against the parent: the transform is decoded back to the source BEFORE it is measured, then again AFTER the parent round trip, and the wire plus its clause must be strictly cheaper than the parent on the source, or the codec reports a refusal with both numbers and passes the text through untouched. Honest ancestry: HORA (X13) is the ancestor and is cited as such — it turns a YYYY-MM-DD HH:MM:SS.mmm that follows a same-date timestamp into a millisecond offset, and its own boundary list says what it cannot do (date changes literal, 6- or 9-digit fractions unmatched, timezone suffixes untouched, DAEDALUS parent). DIASTEMA is that idea generalized until the format stops mattering — any mask, any widths, any separators, any position in the line, any digit count — plus the pattern instead of a marker and the decimal envelope, gated against the CURRENT parent (OURA). Measured this turn on real captured material: a 120-line `find -printf` listing goes 1279 -> 1140 one-chat tokens (-10.9%) and fires, while `ls --full-iso` (447 vs 367) and an application log (unfavourable) are REFUSED with both numbers printed. Adjacent but not substituted: not arithmetic-progression generation (METRON `lin`, KANNABOS `t:`) — those need a law that holds, this only needs the interval to be cheaper than the value; not run-length coding of equal values (every value here is distinct); not a dictionary; not timeline sorting (the source order is preserved exactly); not lossy time bucketing. Greedy: yes — the token ordinal is chosen from at most 8 candidates, each column is scored on its own rendered tokens, and the first paying column is used; no beam, no joint search. Time/CPU: the plan is one pass per candidate ordinal with BigInt chaining, milliseconds; the whole cost is the gate, one parent encode of the source plus one of the transform (107 s + 96 s on the 4 k-token listing, 2 cores). Related, real: HORA in this repository; delta/timestamp compression in log stores (Gorilla, Pelkonen et al., VLDB 2015, doi:10.14778/2824032.2824078, timestamp XOR deltas), the column store (Abadi, Madden, Ferreira, SIGMOD 2006, doi:10.1145/1142473.1142548), PForDelta-style integer-delta coding (Zukowski et al., ICDE 2006, doi:10.1109/ICDE.2006.150; Lemire & Boytsov, Software: Practice and Experience 45(1):1-29, 2015, doi:10.1002/spe.2203, arXiv:1209.2137), format-aware log compression with templates (Drain, ICSE 2017; LogZip), and the observation in this stack that a marker costs one token per line while a run-length pattern costs one per run.)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r: any = diastemaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `in=${r.inTokens}; out=${r.messageTokens}; diastema=${r.diastema}; ${r.notes}` };
      },
    },
    {
      key: 'chronos',
      label: '⏳ CHRONOS-Ω',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = chronosEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'astraea',
      label: '🌌 ASTRAEA-A2',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = astraeaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'polaris',
      label: '🌌 POLARIS-P1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = polarisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'valence',
      label: '⨂ VALENCE-V1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = valenceEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'astral',
      label: '🌌 ASTRAL-A1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = astralEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'aeon',
      label: '♾ AEON-A1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = aeonEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'phoenix',
      label: '𓅂 PHOENIX-P1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = phoenixEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'valkyrie',
      label: '🛡️ VALKYRIE-V1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = valkyrieEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'solaris',
      label: '☀ SOLARIS-S1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = solarisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'orion',
      label: '🌌 ORION-O10',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = orionEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'zero',
      label: '⚡ ZERO-Z10',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = zeroEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'nebula',
      label: '🌌 NEBULA-N9',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = nebulaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'quantum',
      label: '⚛️ QUANTUM-Q9',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = quantumEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'kinetic',
      label: '⚡ KINETIC-K8',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = kineticEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'synergy',
      label: '🌀 SYNERGY-S2',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = synergyEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'hypergraph',
      label: '🕸️ HYPERGRAPH-H2',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = hypergraphEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'hyperion',
      label: '☀ HYPERION-H1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = hyperionEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'quasar',
      label: '✦ QUASAR',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = quasarEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'helixAp',
      label: '⟐ HELIX-AP',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = helixEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'meridian',
      label: '☉ MERIDIAN',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = meridianEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'plexus',
      label: '✺ PLEXUS-PX',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = plexusEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'mosaic',
      label: '▦ MOSAIC-M1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = mosaicEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'atlas',
      label: '✧ ATLAS-A1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = atlasEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'aurora',
      label: '◇ AURORA-A1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = auroraEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'kernel',
      label: '⊙ KERNEL-K1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await kernelEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'zenith',
      label: '☀ ZENITH-Z1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await zenithEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'eclipse',
      label: '◐ ECLIPSE-E1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await eclipseEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'iris',
      label: '◇ IRIS-I1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await irisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'crown',
      label: '♛ CROWN-C1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await crownEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'signet',
      label: '⌗ SIGNET-G1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = signetEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'strata',
      label: '⨂ STRATA-S1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = strataEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'tessera',
      label: '⧉ TESSERA-T1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = tesseraEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'axiom',
      label: '⟦ AXIOM-A1 ⟧',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = axiomEncode(t, enc, []);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'anaphora',
      label: '⟐ Ω-ANAPHORA',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = anaphoraEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'pulse',
      label: '⟡ PULSE-R1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = pulseEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'kappa',
      label: 'κ KAPPA-κ1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = kappaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'phrase',
      label: 'φ PHRASEBOOK-φ1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = phraseEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'tau',
      label: 'τ TAU-τ1',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = tauEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'cadmus', label: '⚔ CADMUS-Ω (Audited Portfolio)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await cadmusEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'proteus', label: '⬥ PROTEUS-Ω (Adaptive Grammar Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await proteusEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'logos', label: 'Ω LOGOS-Ω (Self-Referential Lexicon Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await logosEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'hermes', label: '信 HERMES-Ω (Self-Carried Single-Message Codec)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await hermesEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'icarus', label: '翼 ICARUS (Deterministic Latency Lane)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = icarusEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'daedalus', label: '⧗ DAEDALUS (Predicted-Arm Portfolio)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = daedalusEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'gramma', label: '⟐ GRAMMA-Ω (Notation-Dialect Menu: the layout is not shipped, it is regenerated from the reader\'s own formatting priors — JSON.stringify(v,null,N) re-print or bracket-depth re-indent; every dialect gated byte-exact on the text AND through the library CHIRON reader; plain DAEDALUS is a candidate, so it cannot lose on M)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = grammaEncode(t, enc); return { output: r.decoderPrompt, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; exact=${r.exact}; in=${r.inTokens}` }; },
    },
    {
      key: 'daedalus-dual', label: '⧗ DAEDALUS-D (DAEDALUS wire with a dual-tokenizer glyph pool: every glyph is one token under o200k_base AND cl100k_base; same decoder; decode-gated, identity fallback)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = daedalusDualEncode(t, enc); return { output: r.wire, decoded: r.exact ? t : r.wire, oneChat: r.messageTokens[enc === 'cl100k_base' ? 'cl100k_base' : 'o200k_base'], note: `mode=${r.mode}; arm=${r.winningArm}; o200k=${r.messageTokens.o200k_base}; cl100k=${r.messageTokens.cl100k_base} (raw o200k=${r.inTokens.o200k_base}, cl100k=${r.inTokens.cl100k_base})` }; },
    },
    {
      key: 'lakonikos-d', label: '⟡ LAKONIKOS-D (DAEDALUS-D wire with the terse decoder contract: same dual-tokenizer wire and decoder as DAEDALUS-D, the rules sentence shortened; identity unless the chironDecode round trip is exact)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = lakonikosDualEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens[enc === 'cl100k_base' ? 'cl100k_base' : 'o200k_base'], note: `mode=${r.mode}; arm=${r.winningArm}; o200k=${r.messageTokens.o200k_base} (DAEDALUS-D ${r.messageTokensDualOld.o200k_base}); cl100k=${r.messageTokens.cl100k_base}` }; },
    },
    {
      key: 'lakonikos', label: '⟡ LAKONIKOS (DAEDALUS wire, terse decoder contract: same wire and decoder, fewer contract tokens)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = lakonikosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok (DAEDALUS ${r.messageTokensOld}) vs identity ${r.inTokens}` }; },
    },
    {
      key: 'kalligraphos', label: '✅ KALLIGRAPHOS (Unicode mathematical-alphabet restoration: styled decorative prose -> ASCII + style opcode; otherwise DAEDALUS unchanged; exact)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kalligraphosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.kalligraphosApplied}; spans=${r.kalligraphosSpans}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'crasis', label: 'κ CRASIS (Punctuation-boundary fusion pre-pass: the single space after . ! ? , and before ( " is removed where the live tokenizer shows a compound token, then DAEDALUS; one-line context contract; per-message gated, identity-guarded; exact)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = crasisEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.crasisApplied}; rules=${r.crasisRules.join('') || '-'}${r.crasisFenced ? '/fenced' : ''}; fusion=${r.crasisGain}; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'anagnorisis', label: 'ἀ ANAGNORISIS (Public-canon recognition pre-pass: standard open-source license texts and per-file notices (GitHub/choosealicense templates, versioned catalogue) are recognised byte-exactly — any per-line comment prefix, re-wrap width, url scheme, indentation — and replaced by 【SPDX-ID; layout…: blanks】 references the reader already knows; then DAEDALUS; one-line contract compiled from the features used; exact, identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = anagnorisisEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.canonApplied}; refs=${r.canonRefs.map(x => x.replace(/\n/g, '⏎')).join(' ') || '-'}; tiers=${r.canonTiers.join(',') || '-'}; regions=${r.canonRegionTokens}->${r.canonRefTokens} tok; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'paradeigma', label: '≡ PARADEIGMA (Template entailment for JSON records: a field whose value is, in every object of a shape, the same concatenation of constants and sibling values — "followers_url" = <url>/followers, "avatar_url" = https://…/u/<id>?v=4, "full_name" = nodejs/<name>, "site_admin" = false — is removed from those objects and restored by the reader from one template line per shape ("objects having \"login\": after \"node_id\": …"); templates are induced from the document, verified on every object, chained in field order; the clause is compressed with the JSON; then DAEDALUS; exact, identity-guarded. Measured: GitHub API lists −7…−15 %, user lists −14 %)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = paradeigmaEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; templates=${r.templates} in ${r.templateBlocks.length} block(s); elidedLines=${r.elidedLines}; clause=${r.clauseTokens} tok; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'synartesis', label: '⊢ SYNARTESIS (Entailment from an enclosing key: in an npm lockfile the "resolved" URL of an entry (key node_modules/NAME, version V) is the registry tarball URL built from NAME and V — a function the dictionary cannot see, because its name and version recur inside it. The entry\'s "resolved" line is removed where the rule rebuilds it exactly, one 72-token sentence states the convention and the insertion point, and the reduced JSON is coded by PARADEIGMA (its clause and DAEDALUS). Guards: PARADEIGMA result when the reduced arm does not pay or fails the round trip, so M ≤ PARADEIGMA ≤ DAEDALUS; escape line for payloads that begin with the rule prefix. Measured: 117 of 117 resolved lines in the repository lockfile)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = synartesisEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `reducedArm=${r.reducedArm}; elidedResolved=${r.elidedResolved}; paradeigmaM=${r.paradeigmaM}; reducedM=${r.reducedM ?? '-'}; one-chat=${r.messageTokens} tok (contract counted); ${r.synNotes}` }; },
    },
    {
      key: 'dendron', label: '⊢ ΔΕΝΔΡΟΝ (Brace-tree notation for path and URL lists: a run of lines that share a first segment is written once as a bash brace group, `dir/{a,b/{c,d}}`, which the reader expands in order; the tree wire is used only when it is strictly cheaper than the DAEDALUS frontier, and the dispatch line is escaped for payloads that carry it. Measured: git ls-files (400 files) −102 (−6.5%), markdown paths −19 (−1.7%), 160-line git listing −13; everything else, including timestamped listings, prose and JSON, ties the frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = denEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; frontierM=${r.frontierM}; treeM=${r.treeM ?? '-'}; treeLines=${r.treeLines}; one-chat=${r.messageTokens} tok (contract counted); ${r.notes}` }; },
    },
    {
      key: 'dendrons', label: '⊢ ΔΕΝΔΡΟΝ-Σ (DENDRON-S: the brace tree on any separator. The encoder factors dotted identifiers on "." or paths on "/", whichever is cheaper by one-chat M; lines with { } , or a leading ! are written verbatim behind a "!" marker instead of refusing the whole list; the reader needs no separator; tree arm only when strictly cheaper and round-trip exact; frontier otherwise)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = densEncode(t, enc, {}); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; sep=${JSON.stringify(r.sep)}; frontierM=${r.frontierM}; treeM=${JSON.stringify(r.treeM)}; treeLines=${r.treeLines}; one-chat=${r.messageTokens} tok (contract counted); ${r.notes}` }; },
    },
    {
      key: 'gnomon', label: '∴ ΓΝΩΜΩΝ (GNOMON: fields a public convention fixes from their siblings are not sent. REST link fields (`*_url`) of one JSON object are the object url plus "/"+key stem, or a prefix of an earlier link plus a remainder; npm lockfile `resolved` values are the registry tarball URL of the entry name and version. The reader gets one sentence per rule used, then DAEDALUS; exact, guarded by the plain arm, so never above the frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = gnomonEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `rules=${r.rules.join('+') || 'plain'}; fields rest=${r.fields.rest} npm=${r.fields.npm}; frontierM=${r.frontierM}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'hora', label: '⏱ HORA (Timestamp deltas: a full YYYY-MM-DD HH:MM:SS.mmm that follows a same-date timestamp is written as ※N, N = milliseconds from the previous one; the reader adds N back; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = horaEncode(t, enc); const decoded = horaDecode(r.wire, r.arm); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; marks=${r.marks}; ${r.notes}` }; },
    },
    {
      key: 'akolouthia2', label: '⁺ AKOLOUTHIA-2 (Arithmetic-progression elision, two-term eligibility: a number that continues the number at the same position in the line above, by the step between the two lines above, is written as one marker; the reader computes it; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = akolouthia2Encode(t, enc); const decoded = akolouthia2Decode(r.wire, r.arm); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; marks=${r.marks}; ${r.notes}` }; },
    },
    {
      key: 'akolouthia', label: '⁺ AKOLOUTHIA (Arithmetic-progression elision: a number that continues the number at the same position in the line above, by the same step as the line two above, is written as one marker; the reader computes it)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = akolouthiaEncode(t, enc); const decoded = akolouthiaDecode(r.wire, r.arm); return { output: r.wire, decoded, oneChat: r.messageTokens, note: `arm=${r.arm}; marks=${r.marks}; ${r.notes}` }; },
    },
    {
      key: 'elleipsis', label: '○ ELLEIPSIS (Positional ellipsis: a constant that sits at a fixed field position in every record of a stated class — a shared path prefix on the last field of a listing, a constant column — is removed with no marker and restored by one sentence naming the position, the constant and the lines that keep it literally; then DAEDALUS; exact, identity-guarded. Measured: constants already folded by the dictionary are free (newline/padding/",," residue), so only prefix-before-word removals pay)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = elleipsisEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; rules=${r.rules.map(x => `${x.form}@${x.k}[${x.form === 'cells' ? (x.pairs ?? []).map(p => p.column ?? p.k).join('/') : JSON.stringify(x.value)}]`).join('+') || '-'}; elidedLines=${r.elidedLines}; sentence=${r.clauseTokens} tok; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'epagoge', label: '∴ EPAGOGE (Induced entailment: rule schemas with free parameters — which source-file extensions a trace uses (Java + Kotlin at once, Kotlin file facades), which heading-slug flavour a document uses, which compare-URL stem and tag prefix a changelog uses — are instantiated from the document, verified on every candidate field, stated in one sentence, and the fields are removed; inter-record "zipper" rules included; then DAEDALUS; exact, identity-guarded; ties ENTHYMEME where its fixed rules apply)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = epagogeEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; schemas=${r.schemas.map((s, i) => `${s}[${r.params[i]}]`).join('+') || '-'}; elided=${r.elided} fields (${r.elidedTokens} raw tok); sentence=${r.clauseTokens} tok; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'enthymeme', label: '∴ ENTHYMEME (Entailment elision: fields fixed by a public convention given their neighbours — the source file of a JVM stack frame, the GitHub slug of a Markdown heading link — are removed and restored by the reader from a one-sentence rule; then DAEDALUS; exact, identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = enthymemeEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `applied=${r.applied}; rules=${r.rules.join('+') || '-'}; elided=${r.elided} fields (${r.elidedTokens} raw tok); rule=${r.clauseTokens} tok; plainM=${r.plainMessageTokens}; one-chat=${r.messageTokens} tok (contract counted)` }; },
    },
    {
      key: 'anamnesis', label: 'ἀ ANAMNESIS (deterministic maximal-repeat core: no wall clock, work-bounded, CHIRON wire; single message, contract in band)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = anamnesisEncode(t, enc, { gate: false }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'anamnesis-gated', label: 'ἀ ANAMNESIS-G (same core, plus a one-call gate against the shipped frontier encoder so it cannot lose on token count)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = anamnesisEncode(t, enc, { gate: true }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.delegated ? 'frontier arm kept' : 'core kept'}; ${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'dirfold', label: '▤ DIRFOLD (same-directory path folding: ↑ = the directory of the line above; one-line rule; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = dirfoldEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; folded=${r.folded} lines; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx', label: '▥ PHALANX (ASCII-only fixed pipeline: UUIDFOLD -> DIRFOLD-A -> DITTO -> VERITAS-VX; each stage gated; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; stages=${r.stageTokens.join('/')}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx2', label: '▥ PHALANX-P2 (ASCII-only fixed pipeline: UUIDFOLD -> DIRFOLD-A -> DITTO -> KOINE-K1 (gated on the VERITAS output) -> VERITAS-VX; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanx2Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; koine=${r.koineKept ? 'kept' : 'off'}; stages=${r.stageTokens.join('/')}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx3', label: '▥ PHALANX-P3 (ASCII-only fixed pipeline: UUIDFOLD -> DIRFOLD-A -> DITTO -> KOINE-K1 -> RECALL-R1 (both gated on VERITAS) -> VERITAS-VX; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanx3Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; koine=${r.koineKept ? 'kept' : 'off'}; recall=${r.recallKept ? 'kept' : 'off'}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx4', label: '▦ PHALANX-P4 (KOINE and RECALL headers folded into one legend line; DITTO, DIRFOLD-A, UUIDFOLD inline; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanx4Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; stages=[${r.applied.join(',')}]; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a1', label: '▣ PHALANX-A1 (PHALANX-P4 with VERITAS-A: one-token alias characters for VX references; all stages named in the in-message legend; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA1Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; vx=${r.vxKept}; stages=[${r.applied.join(',')}]; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a2', label: '▣ PHALANX-A2 (PHALANX-A1 with a shorter VXA legend and the per-file minimum over VX window W in {3,2,4}; decoder unchanged; identity unless exact and cheaper)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA2Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; vx=${r.vxKept}; stages=[${r.applied.join(',')}]; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a3', label: '▣ PHALANX-A3 (PHALANX-A2 plus a canonical-JSON layer: a document that is exactly JSON.stringify(v, null, N) is carried minified and re-indented by the decoder; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA3Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a4', label: '▣ PHALANX-A4 (PHALANX-A3 plus a gated log-template stage: tabular text with repeated line shapes is carried as templates plus variables; identity-guarded against A3)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA4Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a5', label: '▣ PHALANX-A5 (PHALANX-A4 plus a gated lossless hard-wrap layer: paragraphs that are exactly greedy-wrapped prose are carried unwrapped and re-wrapped by the decoder; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA5Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer} width=${r.width}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a6', label: '▣ PHALANX-A6 (PHALANX-A5 plus a gated lossless table layer: column-aligned ops tables (ps, ls -l, df) are carried space-separated and re-padded by the decoder; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA6Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a7', label: '▣ PHALANX-A7 (PHALANX-A5 plus a gated lossless column layer: PADTAB2 fixed-cell rows with a verbatim free tail, so ls -l rows with symlink targets stay in one block; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA7Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-u', label: '⟁ VERITAS-U single-pass union dictionary (VXA wire and decoder; candidates of windows 2,3,4 in one greedy pass, no window tournament; exact whole-wire gate; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasUEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `mode=${r.mode}; entries=${r.entries.length}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a10', label: '▣ PHALANX-A10 (PHALANX-A7 with VERITAS-C: token-window and character-substring dictionary, nested equals-free header, one greedy pass; same A7 layers; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA10Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-c', label: '⟁ VERITAS-C dictionary (token-window and character-substring candidates; nested equals-free header; VXC wire; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasCEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `mode=${r.mode}; entries=${r.entries.length}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a9', label: '▣ PHALANX-A9 (PHALANX-A7 with VERITAS-N: the VERITAS-U dictionary whose header phrases may use shorter entries\' aliases; same A7 layers; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA9Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-n', label: '⟁ VERITAS-N nested-header dictionary (VERITAS-U selection; header phrases may refer to shorter entries; VXN wire; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasNEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `mode=${r.mode}; entries=${r.entries.length}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-r', label: '⟁ VERITAS-R (VXR: greedy phrase dictionary with exact-count key reassignment and pruning; standard search budget; VXR wire; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasREncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `entries=${r.entries}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-k', label: '⟁ VERITAS-K (VERITAS-R with wide greedy search for inputs up to 16000 chars; same VXR wire and decoder; standard budget above 16000 chars; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasKEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `mode=${r.mode}; entries=${r.entries}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-m', label: '⟁ VERITAS-M (VERITAS-R with look-past, Cyrillic key pool and decode-gated key-swap hill-climb; full search up to 10000 chars; same VXR wire and decoder; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasMEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `mode=${r.mode}; entries=${r.entries}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'phalanx-a8', label: '▣ PHALANX-A8 (PHALANX-A7 with the VERITAS-U single-pass union dictionary as its VX stage; same wire and decoder as A7; identity-guarded)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = phalanxA8Encode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `layer=${r.layer}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-q', label: '⟁ VERITAS-Q (VERITAS-M search; legend carries the decode instruction: minimal legend without escapes, escape legend with them; decoder unchanged; identity-guarded; NOT Pareto-superior on the 151-file corpus)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasQEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `legend=${r.legend}; entries=${r.entries}; one-chat=${r.outTokens} tok (instruction counted) vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-p', label: '⟁ VERITAS-P (VERITAS-R wire with the VERITAS-Q legend; line-level exact-delta search with look-past, exact whole-wire acceptance in refinement; decode-gated; identity-guarded; NOT Pareto-superior on the 151-file corpus: +8.6% vs DAEDALUS/A10 frontier, -0.4% vs VERITAS-Q)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasPEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `legend=${r.legend}; entries=${r.entries}; trials=${r.trials}; one-chat=${r.outTokens} tok (instruction counted) vs identity ${r.inTokens}` }; },
    },
    {
      key: 'veritas-vx-multi', label: '⟁ VERITAS-VX multi-window (trigram+bigram candidates, real-token gate; same VX1 wire and decoder)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = veritasEncodeMulti(t, enc); const w = withVxLegend(r.wire); return { output: w, decoded: veritasDecodeL(w), oneChat: countTokens(w, enc), note: `${r.mode}; ${r.entries.length} entries; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'ditto', label: '⋮ DITTO (per-field same-as-above marks ^, ASCII-only wire; one-line rule; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = dittoEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; marked=${r.marked} fields; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'uuidfold', label: '▦ UUIDFOLD (canonical lowercase UUIDs as 32 uppercase digits, one-line restore rule; identity unless it pays)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = uuidfoldEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.outTokens, note: `${r.mode}; uuids=${r.uuids}; one-chat=${r.outTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'tabmin', label: '▦ TABMIN (rectangular tables: row arm or column-major arm, whichever is cheaper; column arm carries a one-line reader note)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = tabminEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm} arm; ${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'amphora', label: '⚱ AMPHORA (DAEDALUS ∥ CHIRON exact-gated minimum: adds the full-span CHIRON arm where DAEDALUS falls back to identity on long prose; two-arm tournament)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = amphoraEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'kanon', label: '⚖ KANON (HYLE table-fold gate → DAEDALUS on the folded body; AMPHORA otherwise: generated-column + aligned-table folds, no indentation folds, fixed arm)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kanonEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}; gate=${r.gate}` }; },
    },
    {
      key: 'stadion', label: 'Σ STADION (X72: the score is taken twice, and the search is priced by a counter that is proved against the library on the message that was actually emitted. The stack spends millions of tokenizer calls per document and ~75% of its runtime inside gpt-tokenizer, so X72 replaces the innermost call - the byte-pair rank lookup - with a byte-keyed index built from the library own vocabulary, and the whole stack gets 12 to 30 percent faster at identical numbers. That substitution is only admissible because it is the SAME function, so STADION does not ask you to trust it: every message it emits is re-counted with the library own encode, which shares no code with the index, and a disagreement is a thrown error rather than a shipped price. The one behaviour that has to be reproduced rather than reasoned about is U+FEFF: rank 5574 holds exactly the bytes EF BB BF, but TextDecoder strips a leading BOM, the library decodes those bytes to the empty string, looks THAT up, finds nothing and emits two tokens instead. A faithful-to-intent counter gets that wrong; the differential gate (bench/x72/ids.ts, 323,192 strings, all 256 single bytes, 20,000 fuzzed strings, every fixture chunk) caught it. STADION also carries a fixed-width fold arm: padding runs are 14 percent of dpkg -l and 15 percent of ps aux by measurement, no literal-repetition engine can model a padding run that differs on every line, so the arm induces the column width vector, emits the padding-free normal form, and runs the frontier on THAT. It is never worse by construction (the plain frontier is always computed and kept unless the fold is cheaper AND byte-exact), and honest negative space: on all 29 lanes the induction fails on about half the lines and the re-padding rule costs more than the padding it removes, so the arm abstains on every one of them. Not greedy: the fold is a total function of the input and the only choice is made by measuring the complete message both ways. CPU-bound, no wall clock consulted. Prior art: tiktoken/gpt-tokenizer o200k ranks (the vocabulary), RFC 3629 UTF-8 validity, Abadi et al. column-stores (SIGMOD 2008) and ALP (SIGMOD 2024) for formatting as a rule rather than data. What is new here is a codec that audits its own scoring instrument on its own output.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stadionEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `folded=${r.folded}; parent=${r.parentCodec}; tokens=${r.messageTokens} (library) ${r.scoredTokens} (index) agree=${r.countAgrees}; frontier=${r.frontierTokens}` }; },
    },
    {
      key: 'sylloge', label: '∑ SYLLOGE (X206: the exception is the payload. Every table codec here ships the body or a program of it; SYLLOGE inverts the accounting: rows that FIT a column model are priced at their spec, and the rows that do not are shipped VERBATIM behind one `exc` list in the header line, so an irregular table costs its irregular rows exactly once (no program is forced, nothing is folded to death). The message is `spec: <notation gloss>` then `G<rows> sep "<sep>" [w <widths>] pad <0|1|2> exc <row indexes>` then one spec per column then the exception rows verbatim. Column models: affine with integer/decimal step printed like its base with optional affix and negative direction (~r), clock/ISO time with fixed-step delta, cycle, prefix-shared literal plex, fixed constant, literal list. pad 1 preserves the source column widths so byte-exact reconstruction re-prints the aligned borders, including the border lines themselves (=B in place of an exception line whose bytes equal the border). The message is decoded in-process and compared code-unit for code-unit; a mismatch or a message not strictly smaller than the source is never returned. KEY: the key is free notation gloss (the wire is machine-parsed, the key is for the reader). The first authored key (54 tokens) was terse and UNDER-SPECIFIED — it never stated that r is the 0-based modeled-row index, nor that exc indexes are 0-based over all lines, nor what pad 0/1/2 mean — so a cold reader could not reconstruct the source; it was replaced with a complete 104-token clause set in which every notation token is defined, and `bench/x206/reader3.py` (an independent from-prose re-implementation importing nothing from this module) reproduces all six applied messages byte-exactly. A measured coordinate descent over self-describing pools found a 48-token legible floor; it was not adopted (specification completeness, not token count, is the bar for the key). Measured on this checkout over the canonical 29-lane corpus (bench/x202/lanes.txt), byte-exact wherever it fires: psql-output 289 (frontier 229), markdown-table 235 (172), prices.csv 243 (118), cue-sheet 169 (frontier 101 via STICHOMYTHIA), apt-real 2625 (813), metrics.tsv 315 (197) — it applies on 6 of 29 lanes and beats the frontier on ZERO. Registered empty-handed by design, after the X206 wiring experiment: injecting SYLLOGE into the euro chain (tagstack.ts) flipped the psql-output euro tournament outcome (base measured 229 without the wiring, 244 with it, deterministically, repeat processes, idle box; cause unproven, suspected deterministic work-budget interaction in the shared euro/euthynteria machinery) and the wiring was reverted — tagstack.ts is byte-identical to the receipts-verified parent. Not greedy: exact-reconstruction-first model fit, printed-spec shortest choice, fire-or-not by complete-message gate. Deterministic: total — no clock, no RNG, no environment flags. CPU-bound; model fit is per-column probe-bounded. Prior art: STICHOMYTHIA X73 (column programs — SYLLOGE is the general escape hatch for rows that do not fit), ClickHouse ALP scaled-integer slots (PACMMOD 2024), Virtual/K-regression column generators (arXiv:2410.14066), in-prompt codes decoded by an LLM (arXiv:2604.13066). What is new here is the exception-first accounting: irregular rows are shipped verbatim as the exception list and the regular body is a program, instead of the other way round.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = syllogeEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'sylloge' : 'identity'}; ${r.rows}x${r.cols}; ${r.notes}; encode ${r.ms}ms` }; },
    },
    {
      key: 'prologos', label: 'π PROLOGOS (X204: the prologue, priced at its floor. Every euros-format message in this repository pays 10 tokens for the instruction line — PROLOGOS pays 6. Every AKOLOUTHIA-frame message additionally pays a 40-token English license AFTER its body restating the same euro-layer decode instruction. PROLOGOS is the first registered codec whose mechanism is the wire instruction FRAME as a compressible object: (1) the euro head is tersed to a 6-token English line anchored at the message prefix (-4 on all plain euro lanes; -3 on the Before ¶ envelope used by llm-answer.md); (2) the AKOLOUTHIA/KLIMAX head is tersed to a shorter complete English line (-3); (3) the 40-token post-body license is replaced by the 6-token head instruction itself (-33). Savings on the canonical 29-lane corpus: 11962 -> ~11783 o200k tokens, all of it in the frame, nothing in the content. Mechanism: anchored one-shot aliasing of four frame sites (message prefix x3, message suffix x1), each at most once per message, each restored exactly before decoding via dealiasFrame, so the restored message is handed to akribosParentRead, the repositories fail-closed bounded incumbent reader (X181; it refuses unknown envelopes rather than returning them silently), which decodes every applied lane byte-exactly — euro, before-euro and KLIMAX_AP alike. Byte-exactness is fail-closed: a restored message that does not decode to the source ships the parent instead. NEVER WORSE BY CONSTRUCTION (complete message priced both ways; the smaller wins). Why this is not the rejected X88 preamble experiment: X88 swapped the preamble INSIDE the existing parents and 26 parent gates broke on the anchor string; PROLOGOS edits no parent code path — the frame is aliased in the wire and restored before any incumbent reader sees it, and every lane where restoration fails to decode to the source ships the parent unchanged. Honest scope and limits: NOT a breakthrough and NOT a new compression-primitive claim; the surviving claim is narrow and verified — the frame was priced 34-40 tokens above its information floor, and this codec deletes that slack, general to every euros-frame and AKOLOUTHIA-frame message forever. Identity lanes (lsblk, free-m, uptime-w) and specialized lanes (ls-l-real, cue-sheet, psql-output, markdown-table, prices.csv) abstain by design. Greedy: no (the alias set is fixed and total; the only decision is fire-or-not, made by measuring the complete message). Deterministic: total — no clock, no RNG, no environment flags. CPU-bound; O(len) substring surgery on an already-measured parent. Prior art: euro dictionary format and its license tail (X132 lineage), KLIMAX_AP_KEY/SUFFIX frame contracts (X161/X166 lineage); machine-decodable English contracts recur throughout this stack (e.g. the metrics.tsv ⁺ one-liner). No claim of new compression science.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = prologosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'applied' : 'canonical'}; arms=${r.arms.join('+')||'-'}; base=${r.baseTokens} -> ${r.messageTokens}; ${r.note}` }; },
    },
    {
      key: 'ptychion', label: 'π PTYCHION (X208: the little fold — an AUSTEROS-lineage HYLE table-fold arm whose per-slot phrase pool is extended with X208-measured candidate phrasings, composed in an ELACHISTOS-shaped zero-selector mux with the PROLOGOS and AUSTEROS messages over the canonical TAGSTACK frontier floor. NO selector byte, no arm legend, no bay; the shipped arm rides the result object. Dispatch is exclusive and fail-closed (AKRIBOS with a byte-identical passthrough treated as non-engagement; BRACHYS fold reader; both engage and agree → that decode; both disagree or neither engages → throw). The shipped message is re-decoded through this module own dispatch and any disagreement fail-closes to the prologos result. NEW IN X208: (1) candidate pool entries, each admitted only by the complete-message tokenizer gate — baseLit 17-token A-B form (adopted), runs 19-token form (adopted), align 12-token form (adopted), genHead 12-token form (adopted); baseTape 19-token form admitted on clause-level measurement only and NEVER exercised in this corpus (no c-band lane exists); a date candidate was REMOVED at review; verbatim and cycle measured and rejected in context; (2) a third, fail-closed arm in the zero-selector mux; (3) receipts — bench/x208/receipts/ptychion-all-29.jsonl (29/29 exact) — and a from-spec reader (bench/x208/reader4.ts) reproducing the three fold lanes byte-exactly. Measured on the canonical 29-lane corpus in the receipts environment (OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1): corpus 11962 (X200 receipts) → 11783 (PROLOGOS) → 11718 (PTYCHION, -65 vs PROLOGOS, -244 vs X200). Wins vs PROLOGOS on the four HYLE table-family lanes (prices.csv 104 vs 118; psql-output.txt 203 vs 229; markdown-table.md 159 vs 172; kubectl-get-pods.txt 252 vs 264); twenty other lanes ship the PROLOGOS arm and five ship the parent passthrough — byte-identical to X197 on all twenty-five. Gains are confined to those four lanes; prose, code and the AP-progression lanes are unchanged; NOT a breakthrough and NOT new science — the mechanism class is inherited. NOT wired into the default TAGSTACK chain (this branch does not modify tagstack.ts). Greedy: no. No wall clock consulted by any decision; no speed gain claimed (bench/x208/memoab.ts: 13651 ms cold → 82 ms repeat on an unchanged prices.csv, byte-identical — the X74 document memo doing its documented job, not a cold-input speed result). CONTRAST (out of contract or disqualified): LTSC arXiv:2506.00307v2; CFGzip arXiv:2605.29986v2; de Campos et al. arXiv:2604.13066; K-Token arXiv:2604.15153v3. No LLM is called anywhere in the encode/decode/verify path of this codec.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = ptychionEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm}; ptychion=${r.messageTokens} prologos=${r.prologosTokens} austere=${r.austereTokens} ptychionFold=${r.ptychionTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'kriterion', label: 'κ KRITERION (X209: the criterion — X208 PTYCHION dispatch with the canonical TAGSTACK frontier parent computed ONCE per source and threaded through every arm, plus a small fixed set of anchored one-shot frame-floor aliases measured on complete messages: F1 euro-head drop of a non-load-bearing newline before the § delimiter (6->5 tok); F2 KLIMAX_AP head ws+terse floor (12->10 tok); F3 KLIMAX_AP tail period/ws floor (7->6 tok); the aliases are tried independently, applied only at the message prefix/suffix, kept only when the complete message measures strictly below the incumbent AND re-decodes through this module own dispatch byte-for-byte, else reverted wholesale. NOTHING else about the wire grammar changes; the body, the arm set, the candidate pool and the fail-closed dispatch are exactly X208/PTYCHION. Also ships OMEGA_KRITERION_SERIAL=1 as a documented A/B switch (bench/x209/speed.ts) which decides only which of two byte-identical code paths computes the parent — never any content. NOT wired into the default TAGSTACK chain (this branch does not modify tagstack.ts). Greedy: no (fixed finite arm set; complete-message gate; tie -> base). Deterministic. CPU-bound and FASTER than X208 under the receipts environment by construction (the duplicated frontier passes are threaded, not memoized). NOT a breakthrough and NOT new science; gains are the sum of one-token frame floors on lanes that carry those frames; prose/code/AP lanes unchanged otherwise. Receipts: bench/x209/receipts/kriterion-all-29.jsonl (29/29 exact): corpus 11694 vs 11718 (X208/PTYCHION) vs 11783 (PROLOGOS) vs 11962 (X200 receipts); −24 vs X208, zero lane regresses; 19 lanes strictly smaller (17 euro F1 + metrics.tsv −3 F2B+F3A + tbl/df-h.txt −4 F2B+F3B), 10 byte-identical to X208; from-spec reader: bench/x209/reader5.ts (3 HYLE fold lanes BYTE-EXACT; kubectl A/align outside its scope, verified by in-process gates as in X208). CONTRAST (out of contract or disqualified): LTSC arXiv:2506.00307v2; CFGzip arXiv:2605.29986v2; de Campos et al. arXiv:2604.13066; K-Token arXiv:2604.15153v3. No LLM is called anywhere in the encode/decode/verify path of this codec.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kriterionEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm} karms=[${r.karms.join(',')}]; kriterion=${r.messageTokens} base=${r.baseTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'systasis', label: 'ΦΣ SYSTASIS (X212: composition — exact outer structural and algebraic composition over X211 DIARTHROSIS. Four general domain-free lossless arms gated by complete-message o200k_base token count and an always-on own-dispatch byte-exact round-trip check: (1) alg-table (Φ G<h>/<N><sep>[ h<idx>:<mask>|A<aligns>] <colSpecs>[; +0][; -nl].): self-describing algebraic table synthesis for delimited/aligned tables covering constants, run-length cycles #v*k, HH:MM:SS time progressions @HH:MM:SS+Ks, and multi-slot affine/decimal/modular/zero-padded/letter templates {A+B[zW][%M]}/{cX%M}, eliminating BRACHYS/STICHOMYTHIA 29-113-token prose contracts and trailing empty newlines; (2) tabular-ditto (T...; d<lo>-<hi>(<tags>)): contiguous consecutive-row column-span ditto omission over X211 tabular; (3) diff-hunk (D p h->git hdr[(mode)]; H.): reversible @@ -a,b +c,d @@ offset delta encoding; (4) quote-run (Q>: Qn="> "*n.): run-length collapse of consecutive quote-depth prefixes. Prefix-disjoint direct Φ G and spliced Φ/Δ envelopes, fail-closed dispatch, deterministic, CPU-bound, no LLM anywhere. Receipts (OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1): bench/x212/receipts/systasis-all-29.jsonl (29/29 exact; 26 roundtrip=true, 3 refuses on identity frontier passthroughs lsblk/uptime-w/free-m): corpus 10722 vs 10977 (X211) vs 11330 (X210) vs 11962 (X200); −255 vs X211, ZERO regressions; 9 lanes strictly smaller (ls-l-real −106, metrics −57, tbl/df-h −23, kubectl −22, psql-output −20, prices −10, markdown-table −9, unified-diff −6, email-thread −2); per-domain Δ vs X211: prose −2, ops −151, other −102. From-spec reader: bench/x212/reader8.ts (0 imports from systasis.ts; 26/26 exact, 3 refused across all 29 lanes; subset bench/x212/receipts/reader8-subset.txt; unseen holdouts bench/x212/receipts/unseen-holdouts.txt 9/9 exact, 0 regressions).)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = systasisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm} xarms=[${r.xarms.join(',')}] darms=[${r.darms.join(',')}] sarms=[${r.sarms.join(',')}]; systasis=${r.messageTokens} diarthrosis=${r.diarthrosisTokens} base=${r.baseTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'diarthrosis', label: 'ΦΔ DIARTHROSIS (X211: the joint/articulation — exact outer structural pre-articulation over X210 SYSTOLE. Three general domain-free lossless pre-articulations evaluated against the X210 base under a complete-message tokenizer gate and an always-on own-dispatch byte-exact round-trip gate: (1) tabular fixed-width alignment/padding stripping + header-derived L/R alignment masks h<idx>:<mask>[*], row-cluster profiles P{...}, +1 monotonic columns, =L duplicate columns, trailing front-coding fc, and symlink byte-length invariant a>b(*,@,cK=len); (2) canonical JSON indentation stripping (JSON indent=<N|tab>[+nl]); (3) repeating Git unified-diff headers (D p h->git hdr[(mode)]). Splices at most one self-describing outer clause at the message prefix: `Φ <clause>\\n<rest>` (reusing SYSTOLE Φ) or `Δ <clause>\\n<inner>`. Fail-closed dispatch, zero tagstack wiring, deterministic, CPU-bound, no LLM anywhere. Receipts (OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1): bench/x211/receipts/diarthrosis-all-29.jsonl (29/29 exact; 26 roundtrip=true, 3 refuses on identity frontier passthroughs lsblk/uptime-w/free-m): corpus 10977 vs 11330 (X210) vs 11694 (X209) vs 11962 (X200); −353 vs X210, ZERO regressions; 8 lanes strictly smaller (ls-l-real −204, findmnt −34, ps-aux-real −33, json-pkg −26, dpkg-l −20, unified-diff −18, ps-ef −13, tbl/df-h −5); per-domain Δ vs X210: ops −309, other −44, prose 0. From-spec reader: bench/x211/reader7.ts (0 imports from diarthrosis.ts; 26/26 exact, 3 refused across all 29 lanes; subset bench/x211/receipts/reader7-subset.txt; unseen holdouts bench/x211/receipts/unseen-holdouts.txt 9/9 exact, ps-eo-cpu −8).)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = diarthrosisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm} darms=[${r.darms.join(',')}] sarms=[${r.sarms.join(',')}]; diarthrosis=${r.messageTokens} base=${r.baseTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'systole', label: 'Σ SYSTOLE (X210: the contraction — X209 KRITERION encoding of the source as the incumbent base, plus a FIXED, FINITE set of anchored WHOLE-CONTRACT prefix aliases applied to that base: where an incumbent pays a multi-token instruction/contract line that its own wire grammar emits at a fixed site with fixed bytes, SYSTOLE ships one single Greek capital (each exactly one o200k_base token) carrying the same instruction. Aliased frames: S1 euro head k=v expand print only. (6->1); S2 KLIMAX_AP head ⁺ = number above + change 2 above. (11->1, the F2B-floored AP line); S3 Before-¶ head (8->1); S4 PTYCHION short contract (29->1); S5 PTYCHION mid contract (65->1); S6 PTYCHION full contract (113->1); S7 STICHOMYTHIA cue spec (41->1). Each arm fires at the message prefix only, at most once, at most one can match (the frames open with disjoint bytes), is kept only when the complete message strictly measures below the incumbent on the live tokenizer, AND must re-decode through this module own dispatch byte-for-byte — the gate ALWAYS runs (strictly stronger than the parent arms-only gate); any disagreement reverts to the unaliased X209 base, and if the base itself cannot be re-decoded and no arm fired and the inherited parent arm is not frontier, the encode THROWS and nothing ships (on the frontier parent-passthrough lanes the dispatch refuses BY DESIGN exactly as in X209, and the bytes are byte-identical to the X209 base). One arm was measured and REFUSED on record: S8 the TAGSTACK frame alias (-34 on ls-l-real) — no standalone from-message reader exists for the X117 ΣΥΝΘΕΣΙΣ fused-tape family (akribosParentRead refuses the tape; synthesisDecode without the X74-chain callback fails the ΣΥΜΦΥΊΑ CRC; tagstackDecode likewise), so shipping the alias would have broken this codec own gate. NOT a new dictionary, tape, column model, grammar or compression-science claim; gains are frame bookkeeping in the PROLOGOS/ELACHISTOS/KRITERION lineage. NOT wired into the default TAGSTACK chain (tagstack.ts untouched). Greedy: no (fixed finite arm set; complete-message gate; tie -> base). Deterministic; CPU-bound; no wall clock consulted by any decision; ~the parent work plus a constant-bounded prefix operation. Receipts (OMEGA_DET=1 OMEGA_NO_MEMO=1 OMEGA_ENGRAM=0 OMEGA_OURA_MEMO=0 OMEGA_NO_OROTHESIA=1): bench/x210/receipts/systole-all-29.jsonl (29/29 exact; 25 roundtrip=true, 4 refuses on the parent-passthrough lanes as in X209): corpus 11330 vs 11694 (X209) vs 11718 (X208/PTYCHION) vs 11783 (PROLOGOS) vs 11962 (X200); −364 vs X209; 25 lanes strictly smaller (s1 euro alias ×17 @−4, s2 AP alias ×2 @−9, s3 Before-¶ ×1 @−6, s4 pty-short ×2 @−28, s5 pty-mid ×1 @−64, s6 pty-full ×1 @−112, s7 cue-spec ×1 @−40), 3 raw-identity lanes byte-identical to all parents, ZERO lane regresses; per-domain Δ vs X209: prose −14 (3 lanes), ops −169 (18 lanes), other −181 (8 lanes); per-lane local leader on ALL 29 lanes. From-spec reader: bench/x210/reader6.ts (Part A S-arm restore from the printed spec, no codec import; Part B routes to the declared parent readers; 8 representative lanes EXACT ×7 + REFUSED ×1 (identity passthrough), receipts/reader6-subset.txt). CONTRAST (out of contract or disqualified): LTSC arXiv:2506.00307v2; CFGzip arXiv:2605.29986v2; de Campos et al. arXiv:2604.13066 (system-prompt dictionary; chat-I/O decode impossible without a system-prompt channel; Pith machine review 2026-05-15 open); K-Token Merging arXiv:2604.15153v3; CAFD arXiv:2609.39953; LoPace arXiv:2602.13266 (lossless STORAGE-side codec; different problem); CompactPrompt (Choi et al. 2025-10; lossy hybrid); ProCut (Xu et al. 2025-08; lossy attribution pruning); PartPrompt (2024; lossy); LLMLingua-2 (ACL 2024 Findings; lossy); 500xCompressor (ACL 2025; lossy soft-prompt); zip2zip arXiv:2506.01084; SemToken arXiv:2508.15190. No LLM is called anywhere in the encode/decode/verify path of this codec.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = sistoleEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm} sarms=[${r.sarms.join(',')}]; systole=${r.messageTokens} base=${r.baseTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'elachistos', label: 'ε ELACHISTOS (X197: the least — zero bytes to choose the arm. The wire is byte-for-byte one of three already-verified messages: (a) a PROLOGOS wire (X204 frame aliases restored via dealiasFrame, read by akribosParentRead), (b) an AUSTEROS wire (X71 HYLE table fold, searched English contract, read by brachysDecodeMessage), or (c) the canonical TAGSTACK frontier message unchanged. NOTHING is rewritten or wrapped and there is NO selector byte, arm legend or bay — a stated deviation from the registry selector rule, justified because both arms are fully self-describing English contracts whose decode paths are exclusive and byte-compared: elachistosDecode treats a byte-identical AKRIBOS passthrough as non-engagement, tries the BRACHYS reader, returns the shared decode if both engage and agree, and THROWS if they disagree or neither engages. The arm that fired rides the result object (arm), never the wire (TACHYDROMOS receipt discipline). Whatever the min-token gate elected (complete-message o200k count, tie -> prologos), the shipped message is re-decoded by this module own dispatch before returning and any disagreement fail-closes to the prologos result with a note. Measured on the canonical 29-lane corpus in the frozen receipts environment (OMEGA_DET=1 OMEGA_NO_MEMO=1 ...): 29/29 byte-exact; corpus 11962 (X200 receipts) -> 11783 (PROLOGOS) -> 11739 (ELACHISTOS, -223 vs X200, -44 vs PROLOGOS); wins vs PROLOGOS on 4 lanes, all table-family (kubectl-get-pods 263 vs 264, prices.csv 107 vs 118, psql-output 207 vs 229, markdown-table 162 vs 172); never worse than either arm anywhere; fresh prologos counts reproduced the committed X204 receipts exactly on all 29 lanes. NOT a breakthrough and NOT a general prose/ops result — the gains are concentrated on four table-family lanes and prose is unchanged; the X201 broad prose/ops predicate remains unmet. NOT wired into the default TAGSTACK chain (tagstack.ts untouched; the X206 euro-chain wiring flip stands unexplained). Greedy: no (fixed total arms; min measured complete-message count; tie -> prologos). Deterministic in the receipts environment; outside it HYLE clock-budgeted lanes can move a few tokens. CPU-bound; one PROLOGOS pass (prices the canonical frontier inside) plus one AUSTEROS pass (second pricing hits the X74 in-process memo for repeats); no wall clock consulted by any decision; no speed gain claimed (see bench/x207/README.md for the memo A/B). Prior art: magic-byte/self-describing format dispatch (infer-based sniffing, elide PR #288; content classification palisade#44; arXiv:1002.3174) is the general mechanism and is NOT claimed as new; arm wires are X71/X204; contrast (different problem, lossy or trained or not byte-exact): LTSC arXiv:2506.00307v2, zip2zip arXiv:2506.01084, SemToken arXiv:2508.15190, Z-tokens arXiv:2603.25340. No LLM was called this turn; the austere arm inherits the X71 from-prose reader (bench/x71/reader3.ts); the dispatch mechanism itself is defended by the engagement discriminator plus shipped-message byte-compare, not by an external reader (documented gap in docs/x197-formal-brief.md).)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = elachistosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.arm}; elachistos=${r.messageTokens} prologos=${r.prologosTokens} austere=${r.austereTokens} frontier=${r.frontierTokens}; ${r.note}` }; },
    },
    {
      key: 'tachydromos', label: 'τ TACHYDROMOS (X201: the courier with a receipt. Its message is byte-for-byte the canonical TAGSTACK frontier message — ZERO TOKEN GAIN IS CLAIMED ON ANY CORPUS and none was measured — and what it carries is (1) the X201 allocation discipline folded into the serial search: the per-probe O(|assignment|) re-seed of the candidate glyph assignment in ariadne.ts `renderBest` was removed, because every probe exit path (rollback, acceptance, no-op) already leaves the trial buffer equal to the committed assignment, making the copy redundant on all probes after the first; probe count, RNG order, the acceptance test and every emitted byte are unchanged, and byte-identity is verified by re-encoding all 29 frontier lanes (bench/x202/receipts/frontier.jsonl is the SHA-equal audit of the edit) and (2) a fail-closed integrity receipt carried in the result object: the in-process decode is compared code-unit for code-unit with the source and any mismatch THROWS rather than shipping. The receipt rides the object, not the wire, so contract, decoder, and every parent gate behave exactly as for TAGSTACK. Why registered empty-handed: the corpus is at a measured optimum, and the useful output of that finding is the negative-space table (bench/x201/README.md) — EUROS span retune 0/29 lanes with a byte-exact cheaper move, dead-arm rule elimination 0/29 lanes and 0/45 held-out fixtures, tape rule permutation 0/240 random topological permutations beat first-use order (a greedy best-attach LOST 1-8 tokens on the 9 largest lanes), context-free pair-merge headroom 579 pairs is an artifact, and the 1-token-def rule class never pays in this corpus. Greedy: no (output is the measured parent, bit for bit). Deterministic: total — no clock, no RNG, no env flags. CPU-bound; strictly fewer writes than the parent path; per-lane wall clock on the shared 2-CPU box is NOT a win claim (x200 vs x202 variance exceeds the delta). Prior art: none of the mechanics is new science; the repository precedent for measurement codecs is STADION (X72) and STOICHEION (X74).)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = tachydromosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}` }; },
    },
    {
      key: 'prosphysis',
      label: '§ PROSPHYSIS (X74: the ROW is a constraint system, not a list of cells. Every codec in this stack treats a cell as an independent value — DAEDALUS/SYNKOPE see strings, HYLE/BRACHYS/AUSTEROS/KANON see typed cells, APOGRAPHE/METRON predict a cell from the SAME COLUMN of the row above (a vertical relation), STICHOMYTHIA prints a column from an affine program over a number, ECHO removes text entailed by threading. None of them has a rule of the form "this cell CONTAINS that cell plus an affix", which is exactly the relation a symlink satisfies: in `ls -l` the target of `libX11.so.6 -> libX11.so.6.4.0` is a prefix of material the message has ALREADY PRINTED, one field to the left. PROSPHYSIS rewrites such a field to a one-character marker plus the tail that is genuinely new, and the reader re-derives the rest from the sibling it can still see. Measured on bench/holdout-x41/ls-l-real.txt: 56 of 58 targets are that relation, 821 of 1 123 target characters are the sibling, and the complete message goes 1497 -> 1412 tokens (-85, -5.7%), byte-exact, with a 31-token key PAID FOR. Deletion-only: a line it does not rewrite is passed through byte for byte. Not greedy and not searched: the relation is a total function per line, the only decision is fire-or-not, and it is made by measuring the complete message against the frontier message in the same process and admitting only a strict improvement that decodes exactly. CPU-bound; no wall clock is read by any decision. Prior art, stated not implied: front coding (Bentley & Sedgewick, SODA 1997) and FSST (Boncz/Neumann/Leis, SIGMOD 2020) exploit shared prefixes against a SORTED DICTIONARY or a SHIPPED SYMBOL TABLE; Corra (VLDB 2024 workshop) measures cross-column residual coding at 50-85% WITH a column store and a declared schema; PARADEIGMA in this repository writes a JSON field as a concatenation of constants and sibling values inside a parsed schema. What is new here is the sibling relation inside a one-chat message a reader must execute, recovered from the text, with the whole message gated — and it recovers 5.7%, not 50-85%, because the frontier has already absorbed that redundancy. Honest scope: it wins one lane of 29 and does not fire on the other 28.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = prosphysisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'applied' : 'identity'}; dir=${r.direction ?? '-'}; rewritten=${r.rewritten}; entailedChars=${r.savedChars}; key=${r.contractTokens}; frontier=${r.frontierTokens}; ${r.notes}` }; },
    },
    {
      key: 'stoicheion',
      label: 'ΣΤ STOICHEION (X74: recompute a fixed-width table in its COLUMNS\' own alphabets. The measurement it starts from: against an unreadable floor (brotli -q 11 in o200k-token units) the stack\'s prose lanes are already AT the floor — kb-article 622 vs 608, node-help 863 vs 852 — while the wide-record ops lanes sit 40-60% above it: ls-l 1497 vs 943, ps-aux 1051 vs 743. Every codec here keeps the ROW as the unit, so o200k prices each cell with its generic frequency table instead of the column\'s entropy. STOICHEION induces the fixed-width cuts from the blank profile of the page (both edges of every gap are candidate cuts, the subset chosen by coordinate descent on the MEASURED message cost), infers each column\'s alignment by per-line reconstruction, and recodes each column in its own alphabet: constant, per-column dictionary with ONE index character per row, run-length index, arithmetic progression over printed numbers with padding recovered from the base, fixed-step clock/ISO/date, or cycle. stoicheionDecode runs on the assembled message and the message ships only if it reproduces the source byte for byte and is strictly smaller than the frontier complete message. HONEST RESULT: it does not win on any lane of the 29 (df-h 800 vs 171, kubectl 960 vs 326, ps-aux refills the frontier and still loses), and the reason is measured rather than hidden — on a one-chat wire the fixed key plus a per-column width vector costs more than the frontier\'s own overhead, and the frontier is already at 1.3-1.4x of the unreadable floor on those lanes, so there is no room left for a key. It is registered because it is a measurement, it cannot regress (it returns the incumbent unless it wins), and the negative result is the useful part. Prior art: dictionary coding of columns is C-Store (VLDB 2005), Abadi/Madden/Helfand (SIGMOD 2008), BtrBlocks per-column encoding choice (SIGMOD 2023), ALP scaled decimals (SIGMOD 2024); fixed-width induction is STADION (X72, this repository); schema-once columnar prompting is ONTO, arXiv:2604.17512 (Apr 2026). Exact search per column, cut subset by local search; CPU-bound, no wall clock.)',
      family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stoicheionEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'applied' : 'identity'}; key=${r.contractTokens}; frontier=${r.frontierTokens}; ${r.notes}` }; },
    },
    {
      key: 'stichomythia', label: 'σ STICHOMYTHIA (X73: the column is a PROGRAM, not data. Every table codec here — HYLE, KANON, AUSTEROS, TABMIN, the whole columnar family — treats a body cell as a string to copy and can only win where cells repeat; X73 measured that wall from every side and it held (columnar transposition ~0.2%, TAB normal form -24/0/+28 on three lanes, canonical re-padding byte-exact on 0 of 19-91 rows). EIDOS found one way through it, but only for time and only as a delta. STICHOMYTHIA is the general form: for each column the encoder searches a small family of PROGRAMS — arithmetic progression over printed numbers with an arbitrary integer or decimal step, the same with an arbitrary literal affix on either side and the padding width preserved from the base, a fixed-step clock or ISO stamp or ISO date, a repeating cycle, a constant — and emits the shortest program that PRINTS BACK every value byte-for-byte. A cell is only stored when no program prints it. The message is `spec: v+k*r = v+(k*row#) printed like v; v@+ks = v plus k sec; list* repeats; =v fixed; body = header then rows.` then the header verbatim then one spec per column: nothing else, no table, no tools. On cue-sheet.md (29 rows x 4 cols) the entire body is four programs — 1+1*r, 00:00:02@+3s, s0|s1|s2|s3*, line 0+1*r — and the complete message is 101 tokens against the frontier\'s 163 (-38%), byte-exact. Honest negative space: it wins exactly one lane of the 29 and loses the rest, because the model family is narrow — a column whose values are irregular (metrics.tsv in_mbps is not an AP after row 9) falls back to a literal list joined by `|`, which is worse than the frontier\'s fold. It refuses to emit in that case: the message is decoded in-process and compared to the source, and a message that is not strictly smaller than the identity is never returned. Not greedy: the model is chosen by exact reconstruction first, then by printed spec length, and the codec is admitted to the frontier only by being strictly smaller on a complete decoded message in the same process. CPU-bound, no wall clock consulted. Prior art: Virtual/K regression column generators (arXiv:2410.14066), ClickHouse ALP scaled-integer slots (PACMMOD 2024), Gorilla/Sprintz delta coding (VLDB 2015), in-prompt codes decoded by a model (arXiv:2604.13066). What is new here is a column model that is a printable program over an affixed, padded number rather than a value list, and a key short enough that the program still wins after the key is paid for.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stichomythiaEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'applied' : 'identity'}; ${r.rows}x${r.cols}; specs=${r.models.join(' ; ')}; key=${r.contractTokens}; ${r.notes}` }; },
    },
    {
      key: 'austere', label: 'α AUSTEROS (X71: the decoder instruction is SEARCHED, not authored. Same table fold, same wire notation, same reader as BRACHYS - only the English changes, and it is chosen by measured coordinate descent over a pool of independently unambiguous phrasings, scored by the token count of the COMPLETE message (contract + LF + wire) through the real tokenizer, so a clause that is shorter in isolation but longer in context cannot be adopted. Pool entries are admitted only if they define every notation token, move no scope, keep the explicit grouping A+(B*r mod M) even though it costs 2 tokens (the X70 ambiguity defect on this wire), and carry the band marker verbatim: the literal band is recognised by the prefix "A-B are 0-based body lines", the tape band by the word "c-tape". Exactness does not depend on the rest of the English because the wire is byte-identical to BRACHYSs and a third independent reader (bench/x71/reader3.ts, which imports nothing from this module) reproduces the source from the printed prose alone. Measured on this checkout over 30 lanes: psql-output 244 -> 207 (-37), kubectl-get-pods 326 -> 263 (-63), metrics.tsv 210 -> 185 (-25), prices.csv 133 -> 107 (-26), df-h 171 -> 151 (-20), markdown-table 176 -> 162 (-14); the last three are lanes BRACHYS 4-24 tokens the other way, i.e. the pool, not the fold, is what flips them. Not greedy: coordinate descent with full-message objective, then a complete-message gate against both tagstackEncode and BRACHYS measured in the same process, so no lane can get worse. CPU-bound, no wall clock consulted. Prior art: HYLE/KANON table fold, ClickHouse ALP scaled-integer slots, Virtual/K-regression column generators (arXiv:2410.14066), in-prompt codes decoded by an LLM (arXiv:2604.13066). What is new here is treating the decoder specification as an objective term to minimise under measurement.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = austereEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.applied ? 'austere' : 'fallback'}; band=${r.band ?? '-'}; contract=${r.contractTokens}; austere=${r.messageTokens} vs brachys ${r.brachysTokens} vs frontier ${r.frontierTokens}; tried=${r.tried.join(' ')}` }; },
    },
    {
      key: 'brachys', label: 'β BRACHYS (X70: contract algebra over the HYLE table fold. The wire is HYLE\'s table directives, unchanged; what changes is that the decoder instruction is one closed algebra whose generator families are PARAMETERS of one arithmetic ({A+B}, mM, zW, cX, #p:v,.., @date) instead of one English clause per family, and each clause is emitted only when the wire uses it. Measured on this checkout: instruction 127 -> 75 tok on psql-output, 211 -> 139 on kubectl-get-pods, 145 -> 91 on metrics.tsv, which is what flips the gate. The body arm (literal tape vs CHIRON tape) is chosen by measured complete-message tokens. BRACHYS ships its own reader, written from the contract prose and NOT from HYLE\'s decoder, differentially tested against hyleDecode (2,147 agreements, 0 disagreements, 1,744 fail-closed refusals over 4,000 mutated wires; 1,417/1,417 constructed tables exact under both readers). Emits only when its own reader reproduces the source code unit for code unit AND the complete message is strictly below tagstackEncode\'s complete message measured in the same process; otherwise returns the frontier message unchanged, so no lane can get worse. Not greedy: minimum over two built body arms plus the frontier arm. Prior art: HYLE/KANON (the fold), ALP (scaled-integer decimal columns, PACMMOD 2024) and Virtual/K-regression (correlation-aware column encoding, arXiv:2410.14066).)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = brachysEncode(t, enc); const decoded = brachysDecodeMessage(r.message); return { output: r.message, decoded, oneChat: r.messageTokens, note: `${r.notes}; winner=${r.brachysWinner}; arm=${r.brachysArm ?? '-'}; contract=${r.contractTokens}+wire=${r.wireTokens}; fromSpecReader=${decoded === t}; floor=${r.frontierFloor}` }; },
    },
    {
      key: 'orthos', label: '♦ ORTHOS (Typographic Canonicalization Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = orthosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'stentor', label: '《 STENTOR (Case-Canonicalization Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stentorEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'abacus', label: '〒 ABACUS (Numeric/Unicode-Form Canonicalization Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = abacusEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'procrustes', label: '★ PROCRUSTES (Kerning/Fullwidth Canonicalization Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = procrustesEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'circe', label: '▶ CIRCE (Encoded/Injected-Artifact Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = circeEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'chimera', label: '▪ CHIMERA (Composed-Canonicalization Portfolio)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = chimeraEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'caesura', label: '═ CAESURA (Whitespace-Convention Canonicalization Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = caesuraEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'syntagma', label: '➡ SYNTAGMA (Hangul Canonical-Decomposition Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = syntagmaEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'prosopon', label: '₪ PROSOPON (Mojibake Wrong-Codepage Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = prosoponEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'epistle', label: '℃ EPISTLE (Quoted-Printable MIME Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = epistleEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'arithmos', label: '∞ ARITHMOS (Native-Script Numeral Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = arithmosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'kallos', label: '✔ KALLOS (Styled Typography & Math Font Restoration Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kallosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'panoptes', label: '▬ PANOPTES (Universal Composed-Canonicalization Meta-Pre-Pass)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = panoptesEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'episteme', label: '◈ EPISTEME (Universal Morphological Transduction & Dual-Lattice Lossless Codec)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = epistemeEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'anastrophe', label: '↻ ANASTROPHE (Gated Permutation Family + Closure Result)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = anastropheEncode(t, enc, { maxConfigs: 3, configBudgetMs: 55, armBudgetMs: 3000 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'plinthos', label: '▥ PLINTHOS (Multi-Block Column-Major Transpose)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = plinthosEncode(t, enc, { maxConfigs: 3, configBudgetMs: 55 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'kiones', label: '▦ KIONES (Column-Major Block Transpose + Stack)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kionesEncode(t, enc, { maxConfigs: 4, configBudgetMs: 60 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'polytropos', label: '⟡ POLYTROPOS (Exact-Priced Engine Configuration Space)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = polytroposEncode(t, enc, { maxConfigs: 5, configBudgetMs: 70 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'logistike', label: '⊿ LOGISTIKE (Exact Chunk-Additive Cost Algebra + Wide Portfolio)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = logistikeEncode(t, enc, { maxArms: 4, armBudgetMs: 80 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'akribeia', label: '∴ AKRIBEIA (Exact-Measurement Portfolio + Drop-Polish)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = akribeiaEncode(t, enc, { maxArms: 3, armBudgetMs: 80 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'eustochia', label: '◎ EUSTOCHIA (Aimed Arm Portfolio + Minimal Contract)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = eustochiaEncode(t, enc, { maxArms: 2, armBudgetMs: 80 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'syntomia', label: '⌁ SYNTOMIA (Minimal-Sufficient Decode Contract + Gate Re-Run)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = syntomiaEncode(t, enc, { budgetMs: 1500 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'brachylogia', label: '↯ BRACHYLOGIA (X75: the decoder INSTRUCTION is a named part of the message, contracted by a fixed substitution table and re-verified by invertibility + element coverage + strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = brachylogiaEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'parataxis', label: '⫴ PARATAXIS (X80: lossless column-geometry padding elision — aligned tables pad every field to a fixed column width, and that padding is pure geometry; delete it and declare the widths once, e.g. `§PARATAXIS pad fields to 56 18 12`; lines that would be ambiguous for the reader are listed by number and left literal; guarded by geometry agreement, byte-exact two-layer round trip, decoder-unambiguity and strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = parataxisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },

    {
      key: 'aither', label: '\u0391\u0399\u0398\u0397\u03a1 AITHER (X87: the entropy tier, made shippable \u2014 the repo already owns a two-stage entropy codec, cm.ts (an lpaq-class context-mixing arithmetic coder with a warm-start prior) plus atom-codec.ts (an envelope that carries exactly log2(K) bits per o200k token, K measured live at 65536), and measured over the committed 29-lane frontier it beats EVERY readable parent on EVERY lane: total 12639 -> 9043, -3596 tokens, -28.45%, ls-l-real 1476 -> 731, ps-aux-real 1042 -> 650, apt-real 850 -> 566, code-ts 969 -> 714, and prose too (llm-answer 674 -> 597, email-thread 488 -> 418), all byte-exact. That falsifies two claims this repo has been repeating: that ls -l is bounded by the one-token reference barrier, and that prose is at the tokenizer floor. Both hold only inside the self-describing-message family. AITHER is not a reimplementation \u2014 it is the two fixes that make the envelope safe to ship. (1) PORTABILITY: omegaXiCompress ships the smallest payload from a portfolio that includes CompressionStream(brotli), which Node 22 accepts as a non-standard extension and no browser implements, so 6 of 29 lanes produce a wire the client cannot inflate at all; AITHER restricts the portfolio to the portable set for 103 tokens over the corpus, and reports the surprising fact that a browser-restricted portfolio and a no-CompressionStream portfolio agree on all 29 lanes \u2014 once brotli is refused, cm.ts wins everything deflate and gzip were contesting, so the whole gain is carried by a pure-TypeScript deterministic coder. (2) INTEGRITY: unpackWire trusts its 4-byte header and has no checksum, so a damaged wire can return WRONG TEXT with no error \u2014 measured, 446 of 1390 effective mutations (32.1%) corrupt silently (bench/x87/receipts/xi-fuzz.json). AITHER appends CRC-32(alphabetFingerprint || utf8(source)) as ceil(32/log2 K) = 2 atoms, checked against the TEXT the reader finally gets, so it catches damage anywhere and folds in alphabet drift for free; the same 1856 mutations then refuse 1622 of 1622 effective cases with 0 silent corruptions. Gates P1 portable payload, G1 envelope invariant measured on the shipped wire, G2 integrity round trip, G3 refusal soundness probed by deliberately damaging the wire, G4 determinism, G5 strict win, G6 size bound. THE COST, STATED PLAINLY: the wire is a glyph run and is not readable by the model, so this arm trades the frontier\u2019s readability for its density; both tiers are reported in the ledger and neither number should be quoted alone)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await aitherEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok${r.applied ? '' : ' (refused, identity returned)'}` }; },
    },

    {
      key: 'syntaxis', label: '\u03a3\u03a5\u039d\u03a4\u0386\u039e\u0399\u03a3 SYNTAXIS (X88: LINE-SHAPE FAMILY PARTITION by a LENGTH-INVARIANT, WHITESPACE-GENERAL key, then EVERY family folded, not just the largest \u2014 every population fold in this stack decides "these lines agree" with a key that is length-sensitive or space-only, and the shattering is measurable (bench/x88/receipts/skeleton-census.json): under typos.ts cellSignature, `ls -l /usr/lib/x86_64-linux-gnu` is 21 shapes and its largest group is 23.8% of the lines, `ps aux` 22 shapes / 31.1%, `findmnt` 26 / 7.4%, `dpkg -l` 37 / 7.3%, so TYPOS folds the largest group and leaves 115 of 151 `ls -l` lines as literal text and returns NULL outright on findmnt and dpkg -l; the same space-only split (/\S+| +/g) makes a TAB neither cell nor hole, so `git numstat` \u2014 392 of 400 lines with the identical shape added\tdeleted\tpath, 98% coverage under ANY key \u2014 also gets typosPlan === null, and kannabosCells (/[^ ]+/g) is blind to it the same way. SYNTAXIS splits cells on /\S+|\s+/g so cells.join(\'\') === line for every line of every file (gate G1), signs each line by WHERE ITS GAPS ARE and nothing else, and measured on 14 real lanes that raises largest-group coverage from 23.8->60.3% (ls-l-real, 21 shapes -> 2), 31.4->73.6% (ls-la-usrbin), 56.2->97.8% (ls-l-nm), 2.1->17.7% (dpkg-l-full), 14.8->90.7% (proc-meminfo); then it folds EVERY family that reaches MIN_ROWS: cell positions constant down the family are hoisted into a template, the rest become numbered slots emitted as de-interleaved columns, and a whitespace slot whose length satisfies len = W - len(nextCell) for one constant W over the whole family is RIGHT-ALIGNMENT GEOMETRY and is deleted and recomputed by the reader (G4). A one-character-per-line map routes each source line to its family or to the literal section, so nothing is discarded and the routing itself is what the parent frontier pools best. HONEST LEDGER, and it is a negative one: 75 of 91 corpus lanes encode BYTE-EXACT with 0 wrong round trips and 9 lanes improve GROSS by 2988 tokens total (ls-l-nm -825, ls-l-real -619, ls-full-iso -373, openstack-loghub -348, agent-history.md -206, dump.sql -206, page.html -182, apt-real -132, npm-ls -97), but THROUGH the frontier it is refused on every lane measured, because the frontier already reaches F/raw = 0.222-0.310 on exactly these files (openstack-loghub 4028->896, ls-la-usrbin 3271->946, npm-ls-all 2253->711, find-listing 3997->1140, ls-l-real 5194->1476) while the dense-wire law puts F(wire)/raw(wire) >= 0.563 for any wire this stack produces; a pre-transform therefore has to land below 1.78 x F(source) to have any chance, and no transform measured this turn \u2014 not this one, not the 20-way invertible sweep, not the 10-way probe set \u2014 comes within 2x of that bound. The reason is now understood rather than merely observed: a pre-transform that removes plain repetition makes the wire DENSER, and the parent glyph pool\'s yield is a function of the redundancy left in front of it, so removing repetition early is counterproductive against a pool that removes repetition better. Arms win only where they delete something a substring dictionary cannot represent at all \u2014 recomputable values, positional constants, tree geometry, numeric templates. SYNTAXIS deletes repetition, so it is gated at G7 and refuses; it is registered because it is byte-exact, because it covers the TAB/CRLF/multi-shape blind spot that TYPOS and KANNABOS both miss structurally, and because the refusal is the measured result and not an assumption. Not greedy: the partition is a deterministic grouping, the constants are exact equality, the padding fit is an exact solve for one integer, the separator is the first candidate surviving a scan. CPU-bound and cheap, O(chars) with no tokenizer call inside the transform; the only expensive part is the single parent-frontier encode G7 requires)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const f = tagstackFrontier(t, enc); const r = syntaxisEncode(t, enc, f.messageTokens); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${f.messageTokens} (parent ${f.parentCodec}); shape coverage ${r.oldCoveragePct}%->${r.newCoveragePct}%` }; },
    },

    {
      key: 'meson', label: 'ΜΕΣΟΝ MESON (X110: APOGRAPHE column lifter with SPACE offered to the record-set separator detector — APOGRAPHE_SEPARATORS is [",",TAB,"|",";"] and omits space, so the lifter has never fired on a frontier lane (measured arity 0, modelled 0, lifts 0 on all 15 lanes probed); apt-real is 119/121 lines at arity 4 with a CONSTANT 4th column, which `above` deletes at zero cost per row; opt-in extraSeps so no existing lane changes; same five predictors, same greedy forward addition, same whole-message gate, same wire and decoder as APOGRAPHE)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = mesonEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok; exact=${r.exact}` }; },
    },
    {
      key: 'synedria', label: 'ΣΥΝΕΔΡΙΑ SYNEDRIA (X114 speed lane: a scoped cross-parent replay memo for ONE TAGSTACK frontier measurement. SYNKRISIS->ARCHETYPON->APOGRAPHE, APOGRAPHE, METRON and DIASTEMA begin with the same fresh-epoch APOGRAPHE/OURA sub-encodes; X110 measured 72% duplicate parent ms on findmnt. tagstackEncodeInner opens a council, stores exact results keyed by codec/encoding/text/options/both budgets, admits a hit only at depth=1 used=0 chironUsed=0, and REPLAYS the recorded work+chiron spend before returning a structured clone (X67 soundness: never skip the meter). Bounded per council and discarded on return; no cross-document retention, no wire/contract/decoder change, no token change. Works under OMEGA_ENGRAM=0 and OMEGA_OURA_MEMO=0; OMEGA_SYNEDRIA=0 disables. Encoder-only Pareto lane: identical complete messages, lower CPU where parents duplicate.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { synedriaReset(); const r: any = tagstackEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `SYNEDRIA council hits=${synedriaStats.hits} stores=${synedriaStats.stores} replayedWork=${synedriaStats.replayedWork} replayedChiron=${synedriaStats.replayedChiron}; parent=${r.parentCodec}:${r.parentTokens}; one-chat=${r.messageTokens} tok; exact=${r.exact}; encoder-only speed lane` }; },
    },
    {
      key: 'enallage', label: 'ΕΝΑΛΛΑΓΗ ENALLAGE (X115 radix exchange: a Unix ls -l symbolic permission field is a 10-character rendering of a 12-bit mode; ENALLAGE exchanges it for the canonical 4-digit octal chmod rendering BEFORE the parent frontier prices the text, then declares the inverse in one in-band line. Not a dictionary, predictor, or glyph macro: a bijection between two standard radix renderings of the same bit field. Gates: line-start domain, whole-text octal-ambiguity refusal, independent octal→symbolic inverse, parent reproduction of the rewritten body, strict complete-message win. OMEGA_NO_ENALLAGE=1 disables. CPU-bound, no wall clock in any decision. Source: POSIX chmod/ls folklore; gated candidate construction is repo X74; radix-exchange framing original to X115.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = enallageEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (${r.frontierParent}); exact=${r.exact}` }; },
    },
    {
      key: 'mekos', label: 'ΜΗΚΟΣ MEKOS (X116 measure entailment: in a POSIX long listing a symlink size cell is the UTF-8 byte length of the target path already printed after ` -> ` (lstat st_size). MEKOS replaces that entailed numeric cell with λ BEFORE the parent frontier prices the text and declares the inverse in one in-band key. Not a dictionary, predictor, or radix exchange: a functional dependency between sibling fields of the same record. Gates: line-start l + arrow domain, exact size==byte-length check, whole-text λ-ambiguity refusal, independent inverse, parent reproduction of rewritten body, strict complete-message win. Composes with ENALLAGE octal modes through the X74 chain. OMEGA_NO_MEKOS=1 / OMEGA_MEKOS=0 disables. CPU-bound, no wall clock in any decision. Source: POSIX lstat/readlink semantics (bench/x116/research/sources.md); gated candidate construction is repo X74; measure-entailment framing original to X116.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = mekosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (${r.frontierParent}); exact=${r.exact}` }; },
    },
    {
      key: 'synthesis', label: 'ΣΥΝΘΕΣΙΣ SYNTHESIS (X117 contract CSE + single-pass entailment conjunction: X115/X116 nest ΕΝΑΛΛΑΓΗ (mode radix), ΜΗΚΟΣ (symlink measure) and ΣΥΜΦΥΊΑ (cross-field template) by re-entering the X74 chain per layer, paying three separate keys (48 tok on ls-l-real) and several redundant frontier searches of the same fully-entailed body. SYNTHESIS applies the three disjoint-field rewrites in ONE pass, prices the body through the FULL X74 chain ONCE (X118 repair: base-frontier pricing skipped the wire-level glyph optimizations and measured +12 tok on ls-l-real, so the inner encoder is the same full-chain callback ΕΝΑΛΛΑΓΗ/ΜΗΚΟΣ use), and emits ONE fused in-band key (41 tok, keeps Body first / text after / (1-based) / T+chmod / λ=#bytes after -> / crc) whose clauses are printed in inverse-application order. Not a new wire operator: a contract algebra and schedule over three shipped inverses. Gates: all three rewrites fire, single empty-prefix tail rule, marker absent, canonical key parse, own inverse with CRC, parent reproduction, strict complete-message win. OMEGA_SYNTHESIS=0 / OMEGA_NO_SYNTHESIS=1 disables; constituent kill switches also refuse. CPU-bound, no wall clock in any decision. Source: repo X90/X115/X116 entailments; contract CSE and single-pass conjunction original to X117.)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = synthesisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (${r.frontierParent}); exact=${r.exact}` }; },
    },
    {
      key: 'kenon', label: '\u039a\u0395\u039d\u039f\u039d KENON (X86: column-boundary inference by GAP VOTING \u2014 KANNABOS picks its candidate column counts from the cell-count histogram, which is the wrong question when the last column is prose (`dpkg -l` measures 10:25 9:25 8:23 because those are Description word counts, so the true k=5 is never tried and the lane reports "no grid plan"); \u039a\u0395\u039d\u039f\u039d instead lets every run of two or more spaces vote for the offset at which the next field begins and keeps the offsets that almost every line votes for (dpkg -l: 4:135 34:136 65:136 78:135 \u21d2 k=5), then hands those counts to the existing byte-exact grid machinery; prose cannot manufacture a boundary because its word gaps land at offsets that occur once each; guarded by a support floor G2, byte-exact grid G3/G4, one-line contract G5, TWO-STAGE round trip G6 (frontier reproduces our message, our contract reproduces the source) and a strict win measured through the frontier G7; honest ledger: df-h 171\u2192134 and kubectl 326\u2192304 win, psql +55 and dpkg-l +40 LOSE through the frontier and are refused \u2014 de-interleaving pays where columns are generated, not where they are prose)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kenonEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },

    {
      key: 'schema', label: '\u2299 SCHEMA (X82: token-shape elision by DISCOVERED signature and LENGTH-TABLE decode \u2014 deletes the internal punctuation of machine tokens (semver, ISO dates, clocks, decimals, IPv4) and declares the group widths once, e.g. `\u00a7SCHEMA 8d=dddd-dd-dd 5d=ddd.dd.`; unlike HARMOS the shape catalogue is DISCOVERED from the text rather than hand-written, and unlike HARMOS it pays NO per-instance marker: shapes are made pairwise length-disjoint, so the packed length alone selects the shape; a DISTINCTNESS gate (distinct values / occurrences >= 0.5) is what makes it win, because measured absorption by the parent frontier is 86-103% on repetitive shapes and only 14% on distinct ones; greedy length-disjoint selection in descending raw saving, bounded greedy prune, byte-exact round trip, strict win measured through the frontier, not against it)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = schemaEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },

    {
      key: 'harmos', label: '\u231b CHRONOS (X81: separator-as-geometry inside a compound token \u2014 a timestamp is mostly punctuation, and every hyphen, colon and padding run is an o200k token carrying no information the digits do not already carry; delete the separators and declare the shape once, e.g. `\u00a7X81 ~8=YYYYMMDD.`; shapes are packed most-specific-first and unpacked in exact reverse order, each tagged by marker AND digit-run length so no inverse can consume another payload; the contract is ADAPTIVE, naming only the shapes a lane contains, and that is what turns a loss into a win: psql-output -27 -> -52, cue-sheet +12 -> -8, metrics +21 -> -4 from a shorter contract alone; the day is stored zero-padded and ls -l right-justification is re-derived, not transmitted; guarded by marker-absence G1, byte-exact round trip, and a strict win over the frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = harmosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'sphragis', label: '⚃ SPHRAGIS (X79: generalised separator-shape elision — any run of hex-or-decimal groups over [ - : . / , ] with at most six groups, e.g. `100.00` -> `10000`, `2026-01-02` -> `20260102`, `00:1A:2B` -> `001A2B`; pays no marker per use, only one clause per shape; guarded by width-uniqueness, no-bare-collision, no-merge, word-boundary, byte-exact round trip and strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = sphragisEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'kerma', label: '⚄ KERMA (X78: arbitrary-shape digit-separator elision — any run of digit groups over [ - : . / ] fitted per payload, e.g. `100.00` -> `10000` and `2026-01-02` -> `20260102`; pays no marker per use, only one clause per shape; guarded by width-uniqueness, no-bare-collision, no-merge and a byte-exact round trip)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = kermaEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'merismos', label: '⧉ MERISMOS (X77: intern arbitrary repeated SUBSTRINGS left literal on the frontier wire, ids are single characters absent from the wire, chosen by measured token gain; verified by invertibility + no-self-reference + strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = merismosEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'pinax', label: '▤ PINAX (X76: the composed LEGEND is a table spelled as prose; rewrite it as the table it is, operator set preserved, verified by invertibility + operator coverage + strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = pinaxEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'tachygrafia', label: 'ΤΑΧΥΓΡΑΦΉΑ TACHYGRAFIA (X108: the decoder INSTRUCTION line is shortened by a longest-match-first PHRASE table needing no clause structure; covers the ΣΤΙΧΟΜΥΘΉΑ and ΑΚΟΛΟΥΘΉΑ2 legends no other codec reaches; verified by per-edit invertibility + structural § gate + element coverage + strict win)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = tachygrafiaEncode(t, enc); return { output: r.message, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs frontier ${r.frontierTokens} (parent ${r.frontierParent})` }; },
    },
    {
      key: 'symmetron', label: 'ΣΥΜΜΕΤΡΟΝ SYMMETRON (X109: ΧΕΙΡΩΝ macro candidates ranked by their TOKEN span length instead of their CHARACTER length — the free by-product of the token-grid walk enumerateTokenSpans already performs — so the prefilter cut is denominated in the objective own units; shipped as a meter-headroom-gated sweep dimension because dpkg-l is +5 when forced; verified by chironDecode + ΧΕΙΡΩΝ own exactness)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = symmetronEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `symmetron: proxy=${r.proxy} variant=${r.variant}; one-chat=${r.messageTokens} tok; exact=${r.exact}` }; },
    },
    {
      key: 'synizesis', label: '⇒ SYNIZESIS (Pre-Tokenizer Boundary Collapse by Shape-Template Factoring)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = synizesisEncode(t, enc, { budgetMs: 1500 }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'metatron', label: '⟁ METATRON (Sovereign Morphological, Structural & Dual-Lattice Lossless Codec)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = metatronEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'palimpsest', label: '⎈ PALIMPSEST (Configuration Portfolio)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = palimpsestEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'thoth', label: '𓅜 THOTH (Suffix-Automaton Mining, Clock-Free)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = thothEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'sequoyah', label: '𐌔 SEQUOYAH (Clock-Free Deterministic Assignment)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = sequoyahEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'sibyl', label: '☘ SIBYL (Single-Token Rules + Pooled Alphabet)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = sibylEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'ariadne', label: '⟁ ARIADNE (Symbol-Space Optimal Parse + Glyph Assignment)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = ariadneEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'kairos', label: '⟐ KAIROS (CHIRON search, deterministic work-unit budget: same wire and decoder, reproducible output)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = chironEncode(t, enc, { workUnits: KAIROS_WORK_UNITS }); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok (contract ${r.contractTokens} + wire ${r.outTokens}) vs identity ${r.inTokens}` }; },
    },
    {
      key: 'chiron', label: '⟐ CHIRON (Two-Part-MDL Text Program)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = chironEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok (contract ${r.contractTokens} + wire ${r.outTokens}) vs identity ${r.inTokens}` }; },
    },
    {
      key: 'tachys', label: '⚡ TACHYS (Incompressibility-Certified Latency Lane)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = tachysEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'hydra', label: '🐉 HYDRA (Portfolio-Frontier Closure: TACHYS × KIONES)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = hydraEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'glossia', label: '👅 GLOSSIA (Grammar-Aware Fold: HYDRA × MOSAIC)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = glossiaEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'eidos', label: '⬣ EIDOS (Temporal-Delta Fold: GLOSSIA × Δ)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = eidosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'aion', label: '♾ AION (Invariant-Delta Fold: EIDOS × Constant-Date)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = aionEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'mnemosyne', label: '🧠 MNEMOSYNE (Abstraction-Drain Fold: EIDOS × Template-*)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = mnemosyneEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'nyx', label: '🌑 NYX (Terminal-Program Fold: AION×MNEMOSYNE×OPT-BPE)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = nyxEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'echo', label: '🔊 ECHO (Causal-Thread Fold: quote-recursive ∇ + CHIRON)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = echoEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'lethe', label: '🌊 LETHE (Forgetfulness Fold: ECHO ∪ punct-stego ∇ + accents)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = letheEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'oracle', label: '🔮 ORACLE (Knowledge Fold: firstAuthorYear → parametric memory ∇ pages)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = oracleEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'stichos', label: '📜 STICHOS (Verse-Line Fold: greedy-refill layout ∇ + CHIRON stack)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stichosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'periodos', label: '¶ PERIODOS (per-paragraph measure: greedy-refill layout ∇ + CHIRON stack; reader must count columns — LLM decode unverified)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = periodosEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'stichos-metatron', label: '📜⟁ STICHOS∘METATRON (verse-line layout under METATRON)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = stichosMetatronEncode(t, enc); return { output: r.wire, decoded: r.decoded, oneChat: r.messageTokens, note: `${r.notes}; one-chat=${r.messageTokens} tok vs identity ${r.inTokens}` }; },
    },
    {
      key: 'metis', label: '⬤ METIS-Ω (Polymorphic Grammar Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await metisEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'eupraxia', label: '⬣ EUPRAXIA-Ω (Boundary-Superoptimized Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await eupraxiaEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'dike', label: '⬢ DIKE-Ω (Escape-Free Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await dikeEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'themis', label: '⬡ THEMIS-Ω (Succinct SLP Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await themisEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'nemesis', label: '◆ NEMESIS-Ω (Grammar-of-Grammar Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await nemesisEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'moira', label: '◇ MOIRA-Ω (Constituent Lattice Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await moiraEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'ananke', label: '◊ ANANKE-Ω (Residual Grammar Frontier)', family: 'exact', fidelity: 'exact',
      run: async (t, enc) => { const r = await anankeEncode(t, enc); return { output: r.wire, decoded: r.decoded, note: r.notes }; },
    },
    {
      key: 'khoros',
      label: '⟁ KHOROS-Ω (Terminal Sovereign Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await khorosEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'omni',
      label: '⟁ OMNI-Ω (Terminal Sovereign)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await omniEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'genesis',
      label: '⟁ GENESIS-Ω (Terminal Sovereign)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await genesisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'arche',
      label: '⟁ ARCHE-Ω (Terminal Sovereign)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await archeEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'telos',
      label: '⟁ TELOS-Ω (Terminal Sovereign)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await telosEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'pantheon',
      label: '⟁ PANTHEON-Ω (Terminal Sovereign Non-Rosetta Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await pantheonEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'apeiron',
      label: '⟁ APEIRON-Ω (Terminal Boundless Non-Rosetta Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await apeironEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'noesis',
      label: '⟁ NOESIS-Ω (Terminal Non-Rosetta Absolute Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await noesisEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'synapse',
      label: '⟁ SYNAPSE-Ω (Terminal Non-Rosetta Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await synapseEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'panacea',
      label: '⟁ PANACEA-Ω (Terminal Codec)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await panaceaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'aether',
      label: '⟁ AETHER-A1 (General Prose Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await aetherEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'harmonia',
      label: '⧢ HARMONIA-H1 (Pareto Leader)',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await harmoniaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'rosetta',
      label: '𓋹 ROSETTA-R5.6',
      family: 'exact',
      fidelity: 'exact',
      run: async (t, enc) => {
        const r = await rosettaEncode(t, enc);
        return { output: r.wire, decoded: r.decoded, note: r.notes };
      },
    },
    {
      key: 'losslessAscii',
      label: 'Lossless ASCII',
      family: 'exact',
      fidelity: 'exact',
      run: async (t) => {
        const r = encodeLosslessAscii(t);
        return { output: r.output, decoded: r.decoded };
      },
    },
    { key: 'holographic', label: '🌀 Holographic', family: 'exact', fidelity: 'exact', run: async (t) => { const r = compressHolographic(t); return { output: r.output, decoded: r.decoded }; } },
    { key: 'asgJson', label: 'ASG JSON Rows', family: 'exact', fidelity: 'exact', run: async (t) => { const r = encodeAsg(t); return { output: r.output, decoded: r.decoded }; } },
    { key: 'astCode', label: '💻 True AST Code', family: 'exact', fidelity: 'exact', run: async (t) => { const r = compressAst(t); return { output: r.output, decoded: r.decoded }; } },
    { key: 'caveHolo', label: '🔥 CaveHolo', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressCaveHolo(t).output }) },
    { key: 'ibCaveHolo', label: '🧊 IB-CaveHolo', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressIbCaveHolo(t).output }) },
    { key: 'caveMan', label: '🦴 CaveMan (full)', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: cavemanCompress(t, 'full').output }) },
    { key: 'caveManUltra', label: '🦴 CaveMan (ultra)', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: cavemanCompress(t, 'ultra').output }) },
    { key: 'dragi', label: '🐉 DRAGI D12', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressDragi(t).output }) },
    { key: 'wenyan', label: '文言文 Wenyan', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressWenyan(t, 'lite').output }) },
    { key: 'composite', label: '⚡ CaveMan+DRAGI', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressComposite(t).output }) },
    { key: 'dragiScale', label: '📚 DRAGI Multi', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compressDragiAtScale(t, 3).output }) },
    { key: 'ordos', label: '🔺 Ordos Tri-Band', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compileOrdosTriBand(t).output }) },
    { key: 'noether', label: '⚛ Noether CCL', family: 'semantic', fidelity: 'lossy', run: async (t) => ({ output: compileNoether(t).output }) },
    {
      key: 'hilbert',
      label: '🌌 Hilbert wave projection',
      family: 'semantic',
      fidelity: 'lossy',
      run: async (t) => {
        const m = (await import('@/lib/neuralese-hilbert')) as Record<string, unknown>;
        const fn = m.projectHilbertWave as ((s: string, k?: number) => { output: string }) | undefined;
        if (!fn) throw new Error('projectHilbertWave not exported');
        return { output: fn(t, 12).output };
      },
    }
  ];

  return base;
}

export async function measure(e: Entry, text: string, enc: EncodingName, inTokens: number): Promise<CodecRun> {
  const t0 = performance.now();
  const base: CodecRun = {
    key: e.key,
    label: e.label,
    family: e.family,
    fidelity: e.fidelity,
    output: '',
    outChars: 0,
    inTokens,
    outTokens: 0,
    savingsPct: 0,
    heuristicSavingsPct: 0,
    estimateErrorPts: 0,
    exact: null,
    tokensPerChar: 0,
    ms: 0,
    oneChatTokens: null,
  };
  try {
    const r = await e.run(text, enc);
    const outTokens = countTokens(r.output, enc);
    const hIn = heuristicTokens(text);
    const hOut = heuristicTokens(r.output);
    const real = inTokens ? ((inTokens - outTokens) / inTokens) * 100 : 0;
    const heur = hIn ? ((hIn - hOut) / hIn) * 100 : 0;
    return {
      ...base,
      output: r.output,
      outChars: r.output.length,
      outTokens,
      savingsPct: real,
      heuristicSavingsPct: heur,
      estimateErrorPts: heur - real,
      exact: r.decoded == null ? null : r.decoded === text,
      tokensPerChar: r.output.length ? outTokens / r.output.length : 0,
      ms: performance.now() - t0,
      note: r.note,
      oneChatTokens: r.oneChat ?? (r.output === text ? inTokens : null),
    };
  } catch (err) {
    return { ...base, ms: performance.now() - t0, error: (err as Error).message };
  }
}

export async function runCodecAudit(
  text: string,
  enc: EncodingName,
  deep: boolean,
  onProgress?: (done: number, total: number, label: string) => void,
): Promise<CodecRun[]> {
  const inTokens = countTokens(text, enc);
  const entries = codecEntries().filter((e) => deep || !e.deep);
  const out: CodecRun[] = [];

  const t0 = performance.now();
  try {
    const xi = await omegaXiCompress(text, enc);
    const back = await omegaXiDecode(xi.output, enc);
    const hIn = heuristicTokens(text);
    const hOut = heuristicTokens(xi.output);
    out.push({
      key: 'omega_xi',
      label: 'Ω-Ξ ATOM (this build)',
      family: 'omega-xi',
      fidelity: 'exact',
      oneChatTokens: null,
      output: xi.output,
      outChars: xi.output.length,
      inTokens,
      outTokens: xi.outTokens,
      savingsPct: xi.savingsPct,
      heuristicSavingsPct: hIn ? ((hIn - hOut) / hIn) * 100 : 0,
      estimateErrorPts: (hIn ? ((hIn - hOut) / hIn) * 100 : 0) - xi.savingsPct,
      exact: back === text,
      tokensPerChar: xi.output.length ? xi.outTokens / xi.output.length : 0,
      ms: performance.now() - t0,
      note: `${xi.codecName} · ${xi.bitsPerAtom} bit/atom · 1 tok/atom=${xi.invariantHolds}`,
    });
  } catch (err) {
    out.push({
      key: 'omega_xi',
      label: 'Ω-Ξ ATOM (this build)',
      family: 'omega-xi',
      fidelity: 'exact',
      oneChatTokens: null,
      output: '',
      outChars: 0,
      inTokens,
      outTokens: 0,
      savingsPct: 0,
      heuristicSavingsPct: 0,
      estimateErrorPts: 0,
      exact: false,
      tokensPerChar: 0,
      ms: performance.now() - t0,
      error: (err as Error).message,
    });
  }
  onProgress?.(1, entries.length + 1, 'Ω-Ξ ATOM');

  let i = 1;
  for (const e of entries) {
    out.push(await measure(e, text, enc, inTokens));
    i++;
    onProgress?.(i, entries.length + 1, e.label);
    await new Promise((r) => setTimeout(r, 0));
  }
  return out;
}
