import fs from 'node:fs';import {build} from 'esbuild';
const original=fs.readFileSync('src/lib/omega/bpe-fast.ts','utf8');const anchor='if(n>SCRATCH_MAX &&';if(original.split(anchor).length!==2)throw Error('anchor');
const patched=original.replace(anchor,'if(n>128 &&');
for(const arm of ['A','B'])for(const [name,entry] of [['speed','bench/x164/cache-speed.ts'],['count','bench/x163/count-gate.ts'],['merge','bench/x194/merge-attack.ts']])await build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',outfile:`bench/x194/${name}-${arm}.mjs`,plugins:arm==='A'?[]:[{name:'earlier-heap-dispatch',setup(b){b.onLoad({filter:/[\\/]bpe-fast\.ts$/},()=>({contents:patched,loader:'ts'}));}}]});
fs.writeFileSync('bench/x194/receipts/speed-patch.json',JSON.stringify({production:false,change:'Dispatch chunks >128 bytes to existing exact adjacency heap, versus >1024. No search budget or token model change.'},null,2));
