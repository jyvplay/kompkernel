import fs from 'node:fs';import {build} from 'esbuild';
const original=fs.readFileSync('src/lib/omega/chiron.ts','utf8'),anchor='export function chironDecode(wire: string): string {';if(original.split(anchor).length!==2)throw Error('anchor');
const wrapper=`const x195Cache=new Map<string,string>();let x195Units=0;
export function chironDecode(wire:string):string {
 const hit=x195Cache.get(wire);if(hit!==undefined)return hit;
 const out=x195UncachedDecode(wire),cost=wire.length+out.length;
 if(cost<=100000){while(x195Units+cost>2000000&&x195Cache.size){const first=x195Cache.keys().next().value!;x195Units-=first.length+x195Cache.get(first)!.length;x195Cache.delete(first);}x195Cache.set(wire,out);x195Units+=cost;}
 return out;
}
function x195UncachedDecode(wire: string): string {`;
for(const arm of ['A','B'])for(const [name,entry] of [['speed','bench/x164/cache-speed.ts'],['decoder','bench/x195/decoder-attack.ts']])await build({entryPoints:[entry],bundle:true,platform:'node',format:'esm',outfile:`bench/x195/${name}-${arm}.mjs`,plugins:arm==='A'?[]:[{name:'bounded-pure-decoder-memo',setup(b){b.onLoad({filter:/[\\/]chiron\.ts$/},()=>({contents:original.replace(anchor,wrapper),loader:'ts'}));}}]});
fs.writeFileSync('bench/x195/receipts/speed-patch.json',JSON.stringify({production:false,scope:'CHIRON pure decoder FIFO memo, exact string keys/results, 2M UTF-16 units including output, entry <=100k; exceptions not cached',anchor,wrapper},null,2));
