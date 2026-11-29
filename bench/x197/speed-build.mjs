import fs from 'node:fs';import {build} from 'esbuild';
const original=fs.readFileSync('src/lib/omega/ariadne.ts','utf8'),start=original.indexOf('function vocabByScript('),end=original.indexOf('\n/** Z41 pool modes.',start);if(start<0||end<0)throw Error('vocab anchor');
const replacement=`function vocabByScript(enc: EncodingName): Map<string, string[]> {
  const hit = vocabCache.get(enc); if(hit) return hit;
  const out=new Map<string,string[]>(); for(const sc of CHIRON_SCRIPTS)out.set(sc.name,[]);
  // Intersect memberships: union scripts overlap ordinary blocks. Picking the
  // first character's first script alone would incorrectly drop mixed runs.
  if(CHIRON_SCRIPTS.length>16 || CHIRON_SCRIPTS.some(sc=>(sc.ranges??[[sc.lo,sc.hi]]).some(([lo,hi])=>lo<0||hi>65536)))throw Error('X197 script domain');
  const masks=new Uint16Array(65536);
  CHIRON_SCRIPTS.forEach((sc,i)=>{for(const [lo,hi] of sc.ranges??[[sc.lo,sc.hi]])for(let cp=lo;cp<hi;cp++)masks[cp]|=1<<i;});
  const core=(enc==='o200k_base'?X197O:X197C).bytePairEncodingCoreProcessor;
  const td=new TextDecoder();decodeIds([],enc); // preserve public decoder flush side effect
  const limit=VOCAB_LIMIT[enc]??100277;
  for(let id=0;id<limit;id++){
    const raw=core.tryDecodeToken(id);if(raw===undefined)continue;
    const str=typeof raw==='string'?raw:td.decode(raw);if(!str)continue;
    let mask=(1<<CHIRON_SCRIPTS.length)-1;
    for(let i=0;i<str.length&&mask;i++)mask&=masks[str.charCodeAt(i)];
    if(mask){const first=31-Math.clz32(mask&-mask);out.get(CHIRON_SCRIPTS[first].name)!.push(str);}
  }
  vocabCache.set(enc,out);return out;
}
`;
const patched="import X197O from 'gpt-tokenizer/encoding/o200k_base';\nimport X197C from 'gpt-tokenizer/encoding/cl100k_base';\n"+original.slice(0,start)+replacement+original.slice(end);
for(const arm of ['A','B'])for(const [name,entry] of [['speed','bench/x164/cache-speed.ts'],['pools','bench/x197/pool-attack.ts']])await build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',outfile:`bench/x197/${name}-${arm}.mjs`,plugins:arm==='A'?[]:[{name:'script-mask-singleton-scan',setup(b){b.onLoad({filter:/[\\/]ariadne\.ts$/},()=>({contents:patched,loader:'ts'}));}}]});
fs.writeFileSync('bench/x197/receipts/speed-patch.json',JSON.stringify({production:false,scope:'same vocabulary IDs and order, direct singleton decoding, intersect script membership bitsets, no candidate/search edits',replacement},null,2));
