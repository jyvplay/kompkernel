/** X196 DEKAPHON: decimal canonical Huffman fields, paid in-band codebook.
 * Classical D-ary Huffman coding, NOT an information-theoretic invention.
 * Experimental/unwired; executable inverse is not native-model evidence.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
export type DekaphonMode='space'|'LF'|'lex';
const CAP=50000,ITEMS=12000,TYPES=1024,DEPTH=12,WIRE=200000;
export function dekaphonKey(mode:DekaphonMode){if(!['space','LF','lex'].includes(mode))throw Error('DEKAPHON mode');return `Decode payload first. First line: JSON arrays of strings grouped by decimal code length, starting at length 1. Assign consecutive codes from 0 in listed order, padding to that length; multiply the next unused code by 10 between groups. Parse remaining digits with this prefix-free code. Join decoded strings with ${mode==='space'?'one ASCII space':mode==='LF'?'LF':'nothing'}, preserving their exact contents; print only.\n`;}
function domain(s:string){if(s.length>CAP||!isUtf8TransportStable(s))throw Error('DEKAPHON domain');}
export function dekaphonLengths(weights:number[]){
 if(!weights.length||weights.length>TYPES||weights.some(w=>!Number.isSafeInteger(w)||w<1||w>ITEMS))throw Error('DEKAPHON weights');
 type Node={w:number;id:number;leaf?:number;kids?:Node[]};let serial=weights.length;
 const queue:Node[]=weights.map((w,i)=>({w,id:i,leaf:i}));if(queue.length===1)return [1];
 const pad=(9-(queue.length-1)%9)%9;for(let i=0;i<pad;i++)queue.push({w:0,id:serial++});
 while(queue.length>1){queue.sort((a,b)=>a.w-b.w||a.id-b.id);const kids=queue.splice(0,10);queue.push({w:kids.reduce((s,n)=>s+n.w,0),id:serial++,kids});}
 const lengths=Array(weights.length).fill(0);const visit=(n:Node,d:number)=>{if(n.leaf!==undefined)lengths[n.leaf]=d;else for(const c of n.kids??[])visit(c,d+1);};visit(queue[0],0);if(lengths.some(n=>n<1||n>DEPTH))throw Error('DEKAPHON depth');return lengths as number[];
}
function table(value:unknown){
 if(!Array.isArray(value)||!value.length||value.length>DEPTH)throw Error('DEKAPHON table');const decode=new Map<string,string>(),encode=new Map<string,string>();let next=0,units=0;
 for(let i=0;i<value.length;i++){const group=value[i];if(!Array.isArray(group)||next+group.length>10**(i+1))throw Error('DEKAPHON Kraft');
  for(const word of group){if(typeof word!=='string'||encode.has(word)||!isUtf8TransportStable(word))throw Error('DEKAPHON entry');units+=word.length;if(units>WIRE||encode.size>=TYPES)throw Error('DEKAPHON dictionary cap');const code=String(next++).padStart(i+1,'0');decode.set(code,word);encode.set(word,code);}next*=10;
 }
 if(!encode.size||!value[value.length-1].length)throw Error('DEKAPHON empty table');return {decode,encode};
}
export function dekaphonUndo(folded:string,mode:DekaphonMode){
 dekaphonKey(mode);if(folded.length>WIRE||!isUtf8TransportStable(folded))throw Error('DEKAPHON frame');const cut=folded.indexOf('\n');if(cut<0)throw Error('DEKAPHON framing');const {decode}=table(JSON.parse(folded.slice(0,cut))),digits=folded.slice(cut+1);if(!/^[0-9]*$/.test(digits))throw Error('DEKAPHON digit stream');
 const sep=mode==='space'?' ':mode==='LF'?'\n':'';let code='',out='',count=0;
 for(const digit of digits){code+=digit;if(decode.has(code)){if(++count>ITEMS)throw Error('DEKAPHON item cap');out+=(count>1?sep:'')+decode.get(code)!;code='';if(out.length>CAP)throw Error('DEKAPHON expansion');}else if(code.length>=DEPTH)throw Error('DEKAPHON absent code');}
 if(code||!count)throw Error('DEKAPHON truncated stream');domain(out);return out;
}
export function dekaphonPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if(source.includes('<|'))return [];const plans:{mode:DekaphonMode;order:string;fields:number;types:number;digits:number;folded:string;contract:string;message:string;tokens:number}[]=[];
 for(const mode of ['space','LF','lex'] as const){const fields=mode==='space'?source.split(' '):mode==='LF'?source.split('\n'):(source.match(/[A-Za-z]+|[^A-Za-z]+/g)??['']);if(fields.length>ITEMS)continue;
  const counts=new Map<string,number>();for(const f of fields)counts.set(f,(counts.get(f)??0)+1);if(counts.size>TYPES)continue;const words=[...counts.keys()],lengths=dekaphonLengths([...counts.values()]);
  for(const order of ['first','lexical']){const groups:string[][]=Array.from({length:Math.max(...lengths)},()=>[]);words.forEach((w,i)=>groups[lengths[i]-1].push(w));if(order==='lexical')for(const g of groups)g.sort();const {encode}=table(groups),digits=fields.map(f=>encode.get(f)!).join(''),folded=JSON.stringify(groups)+'\n'+digits;if(folded.length>WIRE||plans.some(p=>p.mode===mode&&p.folded===folded))continue;
   if(dekaphonUndo(folded,mode)!==source)throw Error('DEKAPHON inverse');const contract=dekaphonKey(mode),message=contract+folded;plans.push({mode,order,fields:fields.length,types:counts.size,digits:digits.length,folded,contract,message,tokens:countTokensExact(message,enc)});
  }
 }
 return plans.sort((a,b)=>a.tokens-b.tokens||a.mode.localeCompare(b.mode)||a.order.localeCompare(b.order));
}
export function dekaphonRead(message:string,parent:(s:string)=>string=s=>s){if(message.length>WIRE+2000)throw Error('DEKAPHON message cap');for(const mode of ['space','LF','lex'] as const){const key=dekaphonKey(mode);if(message.startsWith(key))return dekaphonUndo(parent(message.slice(key.length)),mode);}throw Error('DEKAPHON contract');}
