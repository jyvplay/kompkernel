import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {chironDecode} from '../../src/lib/omega/chiron';
const hash=crypto.createHash('sha256');let checks=0;const wires=['','x','§аhello¶аа','§а😀\r\nбaа¶б','§аa¶','§абба¶а','§аa¶б','§а×bad¶а','§аa¶\ud800'];
const run=(wire:string)=>{let out;try{out={result:chironDecode(wire)};}catch(e){out={error:String(e)};}hash.update(JSON.stringify(out));checks++;return JSON.stringify(out);};
for(const w of wires){const a=run(w);assert.equal(run(w),a);assert.equal(run(w),a);}
// Force multiple FIFO evictions; re-read old keys and include empty outputs.
for(let i=0;i<3000;i++){const w='§а'+i+'x'.repeat(900)+'¶аа';const a=run(w);assert.equal(run(w),a);}
for(const w of wires)run(w);
for(const r of fs.readFileSync('bench/x194/receipts/frontier.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))){const p=r.message.indexOf('§');if(p>=0){const w=r.message.slice(p);assert.equal(run(w),run(w));}}
console.log(JSON.stringify({checks,hash:hash.digest('hex'),scope:'Literal/empty/malformed/Unicode, repeated outputs, FIFO eviction, all available canonical CHIRON fragments; A/B hashes compared externally'}));
