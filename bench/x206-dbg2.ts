import { syllogeTryDecode } from '../src/lib/omega/sylloge';
import * as fs from 'node:fs';
const msg = fs.readFileSync('/tmp/sylloge-msg.txt','utf8');
const out = syllogeTryDecode(msg);
console.log('decode === null?', out === null);
if (out !== null) console.log(JSON.stringify(out.slice(0, 300)));
