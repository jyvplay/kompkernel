/** X198 EPOMENO: adaptive last-follower prediction runs.
 * Experimental/unwired. Classical finite-context predictive coding ancestry.
 * No native-model validation or all-stack novelty certification is implied.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
const CAP=50000;
export function epomenoKey(k:number){if(![1,2,3].includes(k))throw Error('EPOMENO order');return `Decode payload first. JSON array: strings emit fields split on ASCII spaces, keeping empty fields; a positive integer emits that many predicted fields. Predictor: the last field previously observed after the same last ${k} output fields. Initially no observations; missing predictions are invalid. After EVERY emitted field, update that context's last follower. Join all emitted fields with single ASCII spaces; print only.\n`;}
function domain(s:string){if(s.length>CAP||!isUtf8TransportStable(s))throw Error('EPOMENO domain');}
export function epomenoUndo(folded:string,k:number){epomenoKey(k);if(folded.length>200000||!isUtf8TransportStable(folded))throw Error('EPOMENO wire');const rows:unknown=JSON.parse(folded);if(!Array.isArray(rows)||rows.length>50001)throw Error('EPOMENO rows');const out:string[]=[],memory=new Map<string,string>();let units=0;
 const context=()=>out.length>=k?JSON.stringify(out.slice(-k)):null;
 const emit=(word:string)=>{units+=word.length+(out.length?1:0);if(units>CAP||out.length>=50001)throw Error('EPOMENO expansion');const c=context();if(c!==null)memory.set(c,word);out.push(word);};
 for(const row of rows){if(typeof row==='string'){for(const word of row.split(' '))emit(word);}else{if(!Number.isSafeInteger(row)||Number(row)<1||Number(row)>50001)throw Error('EPOMENO count');for(let i=0;i<Number(row);i++){const c=context();if(c===null||!memory.has(c))throw Error('EPOMENO absent prediction');emit(memory.get(c)!);}}}
 if(!out.length)throw Error('EPOMENO empty frame');const source=out.join(' ');domain(source);return source;
}
export function epomenoPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if(source.includes('<|'))return [];const fields=source.split(' '),plans:{k:number;min:number;sites:number;folded:string;message:string;tokens:number}[]=[];
 for(const k of [1,2,3]){const memory=new Map<string,string>(),correct:boolean[]=[];
  for(let i=0;i<fields.length;i++){const c=i>=k?JSON.stringify(fields.slice(i-k,i)):null;correct.push(c!==null&&memory.has(c)&&memory.get(c)===fields[i]);if(c!==null)memory.set(c,fields[i]);}
  for(const min of [1,2,4,8]){const rows:(string|number)[]=[],literal:string[]=[];let sites=0;const flush=()=>{if(literal.length){rows.push(literal.join(' '));literal.length=0;}};
   for(let i=0;i<fields.length;){let end=i;while(end<fields.length&&correct[end])end++;if(end-i>=min){flush();rows.push(end-i);sites+=end-i;i=end;}else literal.push(fields[i++]);}flush();
   if(!sites)continue;const folded=JSON.stringify(rows);if(plans.some(p=>p.k===k&&p.folded===folded))continue;if(epomenoUndo(folded,k)!==source)throw Error('EPOMENO inverse');const message=epomenoKey(k)+folded;plans.push({k,min,sites,folded,message,tokens:countTokensExact(message,enc)});
  }
 }return plans.sort((a,b)=>a.tokens-b.tokens||a.k-b.k||a.min-b.min);
}
export function epomenoRead(message:string,parent:(s:string)=>string=s=>s){if(message.length>202000)throw Error('EPOMENO message');for(const k of [1,2,3]){const key=epomenoKey(k);if(message.startsWith(key))return epomenoUndo(parent(message.slice(key.length)),k);}throw Error('EPOMENO contract');}
