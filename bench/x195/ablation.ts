import fs from 'node:fs';import assert from 'node:assert/strict';import {synairesisFromFrontier} from '../../src/lib/omega/synairesis';
const rows=JSON.parse(fs.readFileSync('bench/x195/receipts/screen.json','utf8'));const out=[];
for(const r of rows){const p=r.result;if(!p||p.tokens>=p.baseTokens)continue;const control=synairesisFromFrontier(r.parent,r.source);out.push({path:r.path,tomografi:p.tokens,baseline:r.baseline,existingSynairesis:control?.tokens??r.baseline,cutOnlyWinningMoves:p.rounds.flatMap((q:any)=>q.moves.filter((m:any)=>m.kind.startsWith('cut:')))});if(control)assert.ok(control.layerExact);}
fs.writeFileSync('bench/x195/receipts/ablation.json',JSON.stringify(out,null,2));console.log(out);
