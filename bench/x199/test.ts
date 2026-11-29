import fs from 'node:fs';import assert from 'node:assert/strict';import {diakenonPlans,diakenonUndo,diakenonGap} from '../../src/lib/omega/diakenon';
let checks=0;const pairs:any[]=[];const fixtures=['','abc','😀','abcdefghLONG LONG MIDDLEijklmnop abcdefghLONG LONG MIDDLEijklmnop','abcdefghFIRSTijklmnop abcdefghSECONDijklmnop abcdefgh'];
let seed=199;const rand=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
for(let n=0;n<120;n++){const block=Array.from({length:24+rand()%60},()=>['a','b','😀',' ','\r','\n'][rand()%6]).join('');fixtures.push(block+'Z'+block+'Y'+block);}
for(const source of fixtures)for(const p of diakenonPlans(source)){assert.equal(diakenonUndo(p.folded,p.k),source);pairs.push({source,...p});checks++;}
assert.equal(diakenonGap('abcdefghFIRSTijklmnop abcdefghSECONDijklmnop abcdefgh','ijklmnop',8),null);checks++;
// Even identical local gaps can have a different cross-occurrence gap.
assert.equal(diakenonGap('abcdefghFIRSTijklmnop abcdefghFIRSTijklmnop abcdefgh','ijklmnop',8),null);checks++;
assert.equal(diakenonGap('abcdefghFIRSTijklmnop'+'Z'.repeat(300)+'abcdefghFIRSTijklmnop abcdefgh','ijklmnop',8),'FIRST');checks++;
for(const w of ['[null]','[1]','{}','["abcdefgh",null,"ijklmnop"]','["\\ud800"]','[null,null]']){assert.throws(()=>diakenonUndo(w,8));checks++;}
for(let n=1;n<=256;n++){const gap='😀'.repeat(n),prefix='abcdefgh'+gap+'ijklmnop abcdefgh',folded=JSON.stringify([prefix,null,'ijklmnop']),source=prefix+gap+'ijklmnop';assert.equal(diakenonUndo(folded,8),source);pairs.push({source,folded,k:8});checks++;}
assert.equal(diakenonGap('abcdefgh'+'😀'.repeat(257)+'ijklmnop abcdefgh','ijklmnop',8),null);checks++;
assert.throws(()=>diakenonUndo(JSON.stringify(['x'.repeat(6001)]),8));checks++;
const rows=[];for(const path of fs.readFileSync('bench/x197/lanes.txt','utf8').trim().split('\n')){const source=fs.readFileSync(path,'utf8');try{const plans=diakenonPlans(source);for(const p of plans){assert.equal(diakenonUndo(p.folded,p.k),source);pairs.push({source,...p});checks++;}rows.push({path,plans});}catch(e){if([...source].length<=6000)throw e;rows.push({path,refused:String(e),plans:[]});}}
fs.writeFileSync('bench/x199/receipts/pairs.json',JSON.stringify(pairs));fs.writeFileSync('bench/x199/receipts/screen.json',JSON.stringify({checks,rows},null,2));console.log({checks,pairs:pairs.length,plans:rows.reduce((s,r)=>s+r.plans.length,0)});
