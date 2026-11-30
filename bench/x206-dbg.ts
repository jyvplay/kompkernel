import * as fs from 'node:fs';
import { syllogeEncode, syllogeTryDecode } from '../src/lib/omega/sylloge';
const p = process.argv[2];
const text = fs.readFileSync(p, 'utf8');
// monkeypatch: rebuild message manually by re-running encode internals is not exported;
// instead temporarily measure via a modified encode path is overkill — decode is applied inside encode.
const r = syllogeEncode(text, 'o200k_base');
console.log('applied=', r.applied, 'notes=', r.notes);
if (!r.applied && r.notes.includes('mismatch')) {
  // reproduce message by re-encoding through the same steps is possible only by copying;
  // instead print what decode produced via a fake: skip
}
