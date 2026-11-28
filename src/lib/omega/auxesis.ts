/** X193 AUXESIS: implicit adjacent-phrase dictionary learning.
 * Classical LZMW/Miller-Wegman ancestry, not new compression mathematics.
 * Distinct from explicit CHIRON rules and MNEMA/MARTYS word witnesses.
 * Experimental/unwired; native decoding and all-stack novelty unestablished.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
const CAP=50000,EVENTS=10000,DICT=1024,UNITS=2048;
export function auxesisKey(width:number){if(![2,4,8,16].includes(width))throw Error('AUXESIS width');return `Decode payload first. Split on ASCII spaces retaining empty fields. Start an empty dictionary numbered from 1. Each literal field emits itself; ^N emits dictionary phrase N. After each emission except the first, append previous emitted phrase plus current emitted phrase to the dictionary if together at most ${width} fields and 2048 UTF-16 code units including spaces, and dictionary has fewer than 1024 entries. Duplicates count. References use only prior entries. Join emitted fields with ASCII spaces; preserve all other characters; print only.\n`;}
function domain(s:string){if(s.length>CAP||!isUtf8TransportStable(s))throw Error('AUXESIS domain');}
function learn(dict:string[][],prev:string[]|null,phrase:string[],width:number){
 if(!prev||dict.length>=DICT||prev.length+phrase.length>width)return;
 const combined=[...prev,...phrase];if(combined.join(' ').length<=UNITS)dict.push(combined);
}
export function auxesisUndo(body:string,width:number){
 auxesisKey(width);domain(body);const fields=body.split(' ');if(fields.length>EVENTS)throw Error('AUXESIS events');
 const dict:string[][]=[];let prev:string[]|null=null,units=0,count=0;const out:string[]=[];
 for(const f of fields){let phrase:string[];
  if(f.includes('^')){if(!/^\^[1-9][0-9]{0,3}$/.test(f))throw Error('AUXESIS reference syntax');const n=Number(f.slice(1));if(n>dict.length)throw Error('AUXESIS forward reference');phrase=dict[n-1];}else phrase=[f];
  for(const w of phrase){units+=w.length+(count++?1:0);if(units>CAP||count>EVENTS)throw Error('AUXESIS expansion');out.push(w);}
  learn(dict,prev,phrase,width);prev=phrase;
 }
 const source=out.join(' ');domain(source);return source;
}
export function auxesisPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if(source.includes('^')||source.includes('<|'))return [];const input=source.split(' ');if(input.length>EVENTS)return [];
 const plans:{width:number;threshold:number;folded:string;contract:string;message:string;tokens:number;sites:number;entries:number;maxPhrase:number}[]=[];
 for(const width of [2,4,8,16])for(const threshold of [0,1]){
  const dict:string[][]=[],byFirst=new Map<string,number[]>();let prev:string[]|null=null,sites=0,maxPhrase=0;const body:string[]=[];
  for(let at=0;at<input.length;){let chosen=0,chosenSaving=-Infinity,phrase=[input[at]],wire=input[at];
   // All eligible prior phrases are tested. Greedy greatest local token saving,
   // then longer phrase, then earliest dictionary index; not global optimality.
   for(const i of byFirst.get(input[at])??[]){const p=dict[i];if(at+p.length>input.length||!p.every((w,j)=>w===input[at+j]))continue;
    const ref='^'+(i+1),left=at?' ':'',right=at+p.length<input.length?' ':'';
    const saving=countTokensExact(left+p.join(' ')+right,enc)-countTokensExact(left+ref+right,enc);
    if(saving>=threshold&&(saving>chosenSaving||saving===chosenSaving&&p.length>phrase.length)){chosen=i+1;chosenSaving=saving;phrase=p;wire=ref;}
   }
   body.push(wire);if(chosen){sites++;maxPhrase=Math.max(maxPhrase,phrase.length);}const before=dict.length;learn(dict,prev,phrase,width);
   if(dict.length>before){const first=dict[before][0],ids=byFirst.get(first)??[];ids.push(before);byFirst.set(first,ids);}prev=phrase;at+=phrase.length;
  }
  if(!sites)continue;const folded=body.join(' ');if(plans.some(p=>p.folded===folded&&p.width===width))continue;
  if(auxesisUndo(folded,width)!==source)throw Error('AUXESIS inverse');const contract=auxesisKey(width),message=contract+folded;
  plans.push({width,threshold,folded,contract,message,tokens:countTokensExact(message,enc),sites,entries:dict.length,maxPhrase});
 }
 return plans.sort((a,b)=>a.tokens-b.tokens||a.width-b.width||a.threshold-b.threshold);
}
export function auxesisRead(message:string,parent:(s:string)=>string=s=>s){if(message.length>CAP+2000)throw Error('AUXESIS frame');for(const width of [2,4,8,16]){const key=auxesisKey(width);if(message.startsWith(key))return auxesisUndo(parent(message.slice(key.length)),width);}throw Error('AUXESIS contract');}
