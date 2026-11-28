import assert from 'node:assert/strict';import fs from 'node:fs';import {monodromosWalk} from '../../src/lib/omega/monodromos';import {metridaUndo} from '../../src/lib/omega/metrida';import {thesiUndo} from '../../src/lib/omega/thesi';import {symfrazUndo} from '../../src/lib/omega/symfraz';import {desmiUndo} from '../../src/lib/omega/desmi';
let checks=0;const bad:(()=>unknown)[]=[
()=>monodromosWalk(['a',[['a',[['b',1],['c',1]]],['b',[['a',1]]],['c',[['a',1]]]]]),
()=>monodromosWalk(['a',[['b',[['b',1]]]]]),
()=>metridaUndo('[["Q","a","bb"]]\n~3:Q Q'),
()=>metridaUndo('[["Q","a","bb"]]\n~0:Q'),
()=>thesiUndo('[["word","1,1"]]\n^^'),()=>thesiUndo('[["word","1"]]\n^^'),
()=>symfrazUndo('10\n^',1),()=>symfrazUndo('10 20\n~',1),
()=>desmiUndo('["abc",[[2,2]],"~1;"]'),()=>desmiUndo('["abc",[[0,1]],"~2;"]')];
for(const f of bad){assert.throws(f);checks++;}
assert.equal(monodromosWalk(['a',[['a',[['a',2]]]]]),'a a a');checks++;
assert.equal(thesiUndo('[["Word","1/1/2"]]\n^\r\n^'),'Word\r\nWord');checks++;
assert.equal(symfrazUndo('20 10\na~ b~',1),'a20 b10');checks++;
assert.equal(desmiUndo('["abcd",[[0,3],[1,3]],"~1; ~2;"]'),'abc bcd');checks++;
fs.writeFileSync('bench/x193/receipts/control-attacks.json',JSON.stringify({checks,scope:'Structure-specific ambiguous trail, ambiguous sum, duplicate/scattered postings, side-stream arity, interval bounds and overlap'},null,2));console.log(checks);
