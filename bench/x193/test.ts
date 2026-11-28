import fs from 'node:fs';import assert from 'node:assert/strict';import {encode} from 'gpt-tokenizer/encoding/o200k_base';import {auxesisUndo,auxesisRead,auxesisPlans,auxesisKey} from '../../src/lib/omega/auxesis';
let checks=0;const pairs:any[]=[];
for(const [body,width,source] of [['a b ^1',4,'a b a b'],['a b ^1 ^2',4,'a b a b b a b'],['a b a b ^1 ^3',4,'a b a b a b a b'],['  ',2,'  '],['😀\t a\r\n 😀\t a\r\n ^1',2,'😀\t a\r\n 😀\t a\r\n 😀\t a\r\n'],['',2,'']] as const){assert.equal(auxesisRead(auxesisKey(width)+body),source);pairs.push({folded:body,width,source});checks++;}
// Exhaust all binary field strings up to length nine. Each planned wire must
// invert, including overlapping repetitions and dictionary-state divergence.
for(let n=0;n<=9;n++)for(let m=0;m<2**n;m++){
 const source=Array.from({length:n},(_,i)=>(m>>i)&1?'alpha':'beta').join(' ');
 for(const p of auxesisPlans(source)){assert.equal(auxesisUndo(p.folded,p.width),source);assert.equal(p.tokens,encode(p.message).length);pairs.push({folded:p.folded,width:p.width,source});checks+=2;}
}
// Force dictionary saturation, empty fields, long field non-admission and non-BMP.
for(const source of [Array.from({length:1100},(_,i)=>'w'+i).join(' ')+' w0 w1', 'x'.repeat(2049)+' a '+ 'x'.repeat(2049)+' a',Array(200).fill('alpha beta gamma delta').join(' '),' a  b\r\n \t😀 a  b\r\n \t😀\0 '])for(const p of auxesisPlans(source)){assert.equal(auxesisUndo(p.folded,p.width),source);pairs.push({folded:p.folded,width:p.width,source});checks++;}
// Patch-specific attack: scalar length and UTF-16 length differ at the cap.
for(const k of [1022,1023,1024]){const word='😀'.repeat(k),body=word+' a ^1';if(2*k+2<=2048){const source=word+' a '+word+' a';assert.equal(auxesisUndo(body,4),source);pairs.push({folded:body,width:4,source});}else assert.throws(()=>auxesisUndo(body,4));checks++;}
const saturated=Array(1025).fill('a').join(' ')+' ^1024';assert.equal(auxesisUndo(saturated,4),Array(1027).fill('a').join(' '));pairs.push({folded:saturated,width:4,source:Array(1027).fill('a').join(' ')});checks++;
const attacks=['😀'.repeat(1024)+' a ^1',Array(1025).fill('a').join(' ')+' ^1025','a b ^1 ^3','^1','a ^1','a b ^0','a b ^01','a b ^2','a b ^^1','a b ^1;','a b c^1','a b ^10000','\ud800','a'.repeat(50001),Array(10001).fill('a').join(' '),'a b '+Array(6000).fill('^1').join(' ')];
for(const body of attacks){assert.throws(()=>auxesisUndo(body,4));checks++;}assert.throws(()=>auxesisUndo('a b',3));checks++;
const files=[...fs.readFileSync('bench/x193/lanes.txt','utf8').trim().split('\n'),...JSON.parse(fs.readFileSync('bench/x182/receipts/heldout-sources.json','utf8')).map((x:any)=>x.file),...JSON.parse(fs.readFileSync('bench/x184/receipts/heldout-sources.json','utf8')).map((x:any)=>x.file),...JSON.parse(fs.readFileSync('bench/x191/receipts/heldout-sources.json','utf8')).map((x:any)=>x.file)],rows=[];
for(const path of files){const source=fs.readFileSync(path,'utf8'),t=performance.now(),plans=auxesisPlans(source);for(const p of plans){assert.equal(auxesisUndo(p.folded,p.width),source);assert.equal(p.tokens,encode(p.message).length);pairs.push({folded:p.folded,width:p.width,source});checks+=2;}rows.push({path,raw:encode(source).length,ms:performance.now()-t,plans});console.log(path,plans.length,plans[0]?.tokens);}
fs.writeFileSync('bench/x193/receipts/unit-pairs.json',JSON.stringify(pairs));fs.writeFileSync('bench/x193/receipts/attacks.json',JSON.stringify(attacks));fs.writeFileSync('bench/x193/receipts/screen.json',JSON.stringify({checks,sources:files.length,rows},null,2));console.log({checks,sources:files.length});
