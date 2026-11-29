/** X194 PROTAXIS: bounded move-to-front lexical ranks.
 * Classical word-level MTF ancestry, not new information theory. Experimental,
 * unwired; executable inversion does not verify basic-chat model behavior.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
export const PROTAXIS_ALPHABET='αβγδεζηθικλμνξοπρστυφχψω';
const CAP=50000,MAX_WORD=128,EVENTS=10000;
export function protaxisKey(min:number){if(![4,8,12].includes(min))throw Error('PROTAXIS threshold');return `Decode payload first. Scan ASCII words and single Greek markers left to right, without rescanning replacements. Markers ${PROTAXIS_ALPHABET} index a list from 1. Initially empty. After each decoded word of at least ${min} letters, remove its old entry, prepend it, and retain the first 24 distinct words. A marker emits its indexed word before updating the list. Preserve all other characters; print only.\n`;}
function domain(s:string){if(s.length>CAP||!isUtf8TransportStable(s))throw Error('PROTAXIS domain');}
function events(s:string){const a=[...s.matchAll(new RegExp('[A-Za-z]+|['+PROTAXIS_ALPHABET+']','g'))];if(a.length>EVENTS||a.some(m=>m[0].length>MAX_WORD))throw Error('PROTAXIS events');return a;}
function promote(history:string[],word:string,min:number){if(word.length<min)return;const at=history.indexOf(word);if(at>=0)history.splice(at,1);history.unshift(word);if(history.length>24)history.pop();}
export function protaxisUndo(body:string,min:number){
 protaxisKey(min);domain(body);const history:string[]=[];let out='',last=0;
 for(const m of events(body)){const rank=PROTAXIS_ALPHABET.indexOf(m[0]);let word=m[0];if(rank>=0){if(rank>=history.length)throw Error('PROTAXIS unavailable rank');word=history[rank];}
  out+=body.slice(last,m.index)+word;if(out.length>CAP)throw Error('PROTAXIS expansion');promote(history,word,min);last=m.index!+m[0].length;
 }
 out+=body.slice(last);domain(out);return out;
}
export function protaxisPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if([...source].some(c=>PROTAXIS_ALPHABET.includes(c))||source.includes('<|'))return [];
 const words=events(source);const plans:{min:number;threshold:number;sites:number;folded:string;contract:string;message:string;tokens:number}[]=[];
 for(const min of [4,8,12])for(const threshold of [0,1]){
  const history:string[]=[];let folded='',last=0,sites=0;
  for(const m of words){const word=m[0],rank=history.indexOf(word),at=m.index!;let wire=word;
   if(rank>=0){const left=source.slice(Math.max(0,at-1),at),right=source.slice(at+word.length,at+word.length+1),ref=PROTAXIS_ALPHABET[rank];
    if(countTokensExact(left+word+right,enc)-countTokensExact(left+ref+right,enc)>=threshold){wire=ref;sites++;}}
   folded+=source.slice(last,at)+wire;last=at+word.length;promote(history,word,min);
  }
  folded+=source.slice(last);if(!sites||plans.some(p=>p.min===min&&p.folded===folded))continue;
  if(protaxisUndo(folded,min)!==source)throw Error('PROTAXIS inverse');const contract=protaxisKey(min),message=contract+folded;plans.push({min,threshold,sites,folded,contract,message,tokens:countTokensExact(message,enc)});
 }
 return plans.sort((a,b)=>a.tokens-b.tokens||a.min-b.min||a.threshold-b.threshold);
}
export function protaxisRead(message:string,parent:(s:string)=>string=s=>s){if(message.length>CAP+2000)throw Error('PROTAXIS frame');for(const min of [4,8,12]){const key=protaxisKey(min);if(message.startsWith(key))return protaxisUndo(parent(message.slice(key.length)),min);}throw Error('PROTAXIS contract');}
