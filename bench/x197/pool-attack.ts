import assert from 'node:assert/strict';import crypto from 'node:crypto';import {scriptPool} from '../../src/lib/omega/ariadne';import {CHIRON_SCRIPTS,chironInScript} from '../../src/lib/omega/chiron';import {decodeIds} from '../../src/lib/omega/bpe';import O from 'gpt-tokenizer/encoding/o200k_base';import C from 'gpt-tokenizer/encoding/cl100k_base';
const h=crypto.createHash('sha256');let checks=0;
for(const enc of ['o200k_base','cl100k_base'] as const){const core=(enc==='o200k_base'?O:C).bytePairEncodingCoreProcessor,td=new TextDecoder();
 for(let id=0;id<(enc==='o200k_base'?200006:100277);id++){let expected:string|undefined;try{expected=decodeIds([id],enc);}catch{}const raw=(core as any).tryDecodeToken(id),actual=raw===undefined?undefined:typeof raw==='string'?raw:td.decode(raw);assert.equal(actual,expected);checks++;}
 for(const sc of CHIRON_SCRIPTS)for(const mode of [false,true,'first','pairs'] as const){const p=scriptPool(sc,enc,mode);const v={enc,name:sc.name,mode,chars:p.chars,pairs:[...p.pairs],degree:[...p.degree],ngrams:[...p.ngrams]};h.update(JSON.stringify(v));checks++;}
}
for(let cp=0;cp<65536;cp++){const matches=CHIRON_SCRIPTS.map((sc,i)=>chironInScript(sc,cp)?i:-1).filter(x=>x>=0);let mask=0;for(const i of matches)mask|=1<<i;assert.equal(mask?31-Math.clz32(mask&-mask):-1,matches[0]??-1);checks++;}
console.log(JSON.stringify({checks,hash:h.digest('hex'),scope:'all singleton IDs including invalid/partial UTF8/BOM/special IDs; all scripts, both encodings and four dual modes; BMP memberships'}));
