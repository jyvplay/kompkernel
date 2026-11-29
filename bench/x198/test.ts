import fs from 'node:fs';import assert from 'node:assert/strict';import {epomenoPlans,epomenoUndo} from '../../src/lib/omega/epomeno';
let checks=0;const pairs:any[]=[];let seed=198;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
const fixtures=['',' ','  ','a b a b a b','a x a y a x a y','😀 a 😀 a 😀 a','a\r\nb a\r\nb a\r\nb','\uFEFFa \0 \uFEFFa \0','a  a  a  a','__proto__ constructor __proto__ constructor'];
for(let i=0;i<300;i++){const a=['a','b','c','','😀','é','\n','\t','constructor'];fixtures.push(Array.from({length:rand()%90},()=>a[rand()%a.length]).join(' '));}
for(const source of fixtures)for(const p of epomenoPlans(source)){assert.equal(epomenoUndo(p.folded,p.k),source);pairs.push({source,...p});checks++;}
for(const folded of ['[]','[1]','["a",0]','["a",-1]','["a",1.5]','["a",true]','["a",null]','["a",{}]','["a",50002]','["a b",1]']){assert.throws(()=>epomenoUndo(folded,1));checks++;}
// Predictions themselves update contexts; checking stale context or word history fails here.
assert.equal(epomenoUndo('["a b a",3]',1),'a b a b a b');checks++;
assert.equal(epomenoUndo('["a x a y a",1]',1),'a x a y a y');checks++;
assert.throws(()=>epomenoUndo('["a a",50000]',1));checks++;
const lanes=fs.readFileSync('bench/x197/lanes.txt','utf8').trim().split('\n'),baseline=new Map(fs.readFileSync('bench/x196/receipts/frontier.jsonl','utf8').trim().split('\n').map(s=>{const r=JSON.parse(s);return [r.path,r.tokens];}));
const screen=lanes.map(path=>{const source=fs.readFileSync(path,'utf8'),plans=epomenoPlans(source);for(const p of plans){assert.equal(epomenoUndo(p.folded,p.k),source);pairs.push({source,...p});checks++;}return {path,baseline:baseline.get(path),plans};});
fs.writeFileSync('bench/x198/receipts/pairs.json',JSON.stringify(pairs));fs.writeFileSync('bench/x198/receipts/screen.json',JSON.stringify(screen,null,2));fs.writeFileSync('bench/x198/receipts/test.json',JSON.stringify({checks,pairs:pairs.length,fixtures:fixtures.length,lanes:lanes.length},null,2));console.log({checks,pairs:pairs.length});
