import assert from 'node:assert/strict';import {countTokens,countTokensExact,chunkCacheClear,tokenTail,pretokSource,type EncodingName} from '../../src/lib/omega/bpe';
let checks=0;const parts=['','a','12','1234',' a','\r\n',' \n \n','中','é','😀','\ud800','\udc00','\u00a0','\ufeff',"'s",'!!!','AaBb'];
for(const enc of ['o200k_base','cl100k_base'] as EncodingName[])for(const a of parts)for(const b of parts)for(const c of ['','x','\n']){
 const s=(a+b+c).repeat(8);chunkCacheClear();assert.equal(countTokens(s,enc),countTokensExact(s,enc));const tail=tokenTail(s,enc);assert(tail);assert.equal(tail.tot,countTokensExact(s,enc));assert.equal(tail.tailTok,countTokensExact(tail.tail,enc));checks+=3;
 for(const m of s.matchAll(new RegExp(pretokSource(enc),'gu'))){assert.equal(countTokens(m[0],enc),countTokensExact(m[0],enc));checks++;}
}
console.log(JSON.stringify({checks,scope:'Known-chunk dispatch versus generic short strings; whitespace resegmentation, lone surrogates, both encodings and cache clears'}));
