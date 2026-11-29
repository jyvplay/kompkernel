import assert from 'node:assert/strict';import {fastCount} from '../../src/lib/omega/bpe-fast';import {encode} from 'gpt-tokenizer/encoding/o200k_base';import crypto from 'node:crypto';let checks=0;const h=crypto.createHash('sha256');
function check(s:string){const before=encode(s).length,n=fastCount(s);assert.equal(n,before);assert.equal(encode(s).length,before);h.update(s);h.update(String(n));checks++;}
for(let c=0;c<65536;c++)check(String.fromCharCode(c));const chars='abcdefghijklmnopqrstuvwxyz ABC01';for(const a of chars)for(const b of chars)for(const c of chars)check(a+b+c);
for(const s of ['\ufeff','\ud800x','x\udfff','🙂','\0\0\0','é😀'])check(s);
console.log(JSON.stringify({checks,hash:h.digest('hex'),scope:'All BMP code units including lone surrogates; 32^3 ASCII triples; BOM, NUL, astral boundaries; before/after reference checks'}));
