/** X197 DROMOS: final-output-addressed bidirectional macro parsing.
 * Experimental/unwired. Classical lex-parse/BMS ancestry, not new mathematics.
 * Copy edges may point forward and overlap; validity is per-character grounding,
 * not whole-rule topological order. Fully paid contract, no native-model claim.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
export const DROMOS_KEY='Decode payload first. JSON array builds an output character array: a string appends its literal characters; [p,n] appends n slots copying output positions p through p+n-1 (zero-based Unicode characters, not bytes). Copies may point forward or overlap. Resolve character dependencies to literals; cycles are invalid. Join all characters; print only.\n';
const CAP=50000,SCALARS=20000,WIRE=150000,ROWS=10000;
export type DromosRow=string|[number,number];
function domain(s:string){if(s.length>CAP||!isUtf8TransportStable(s))throw Error('DROMOS domain');}
/** Prefix-doubling suffix array and Kasai LCP. No locale-sensitive comparisons. */
export function dromosSuffixes(a:string[]){
 const n=a.length;if(n>SCALARS||a.some(c=>[...c].length!==1||!isUtf8TransportStable(c)))throw Error('DROMOS alphabet');
 const symbols=[...new Set(a)].sort(),ids=new Map(symbols.map((c,i)=>[c,i]));let rank=a.map(c=>ids.get(c)!);const sa=Array.from({length:n},(_,i)=>i);
 for(let k=1;k<n;k*=2){sa.sort((i,j)=>rank[i]-rank[j]||(rank[i+k]??-1)-(rank[j+k]??-1));const next=Array(n).fill(0);for(let t=1;t<n;t++){const i=sa[t-1],j=sa[t];next[j]=next[i]+Number(rank[i]!==rank[j]||(rank[i+k]??-1)!==(rank[j+k]??-1));}rank=next;if(rank[sa[n-1]]===n-1)break;}
 const inv=new Int32Array(n);sa.forEach((p,i)=>inv[p]=i);const lcp=new Int32Array(n);let h=0;
 for(let i=0;i<n;i++){const r=inv[i];if(r===0){h=0;continue;}const j=sa[r-1];while(i+h<n&&j+h<n&&a[i+h]===a[j+h])h++;lcp[r]=h;if(h)h--;}
 return {sa,inv,lcp};
}
export function dromosUndo(folded:string){
 if(folded.length>WIRE||!isUtf8TransportStable(folded))throw Error('DROMOS frame');const rows:unknown=JSON.parse(folded);if(!Array.isArray(rows)||rows.length>ROWS)throw Error('DROMOS rows');
 const out:(string|undefined)[]=[],links:number[]=[];
 for(const row of rows){if(typeof row==='string'){if(!isUtf8TransportStable(row))throw Error('DROMOS literal');for(const c of row){out.push(c);links.push(-1);}}else{
  if(!Array.isArray(row)||row.length!==2||!row.every(Number.isSafeInteger)||row[0]<0||row[1]<1||row[1]>SCALARS)throw Error('DROMOS copy');
  for(let k=0;k<row[1];k++){out.push(undefined);links.push(row[0]+k);}
 }if(out.length>SCALARS)throw Error('DROMOS expansion');}
 const state=new Uint8Array(out.length);
 for(let start=0;start<out.length;start++){if(out[start]!==undefined)continue;let i=start;const path:number[]=[];
  while(out[i]===undefined){if(i<0||i>=out.length)throw Error('DROMOS address');if(state[i]===1)throw Error('DROMOS cycle');state[i]=1;path.push(i);i=links[i];}
  for(const j of path){out[j]=out[i];state[j]=2;}
 }
 const source=out.join('');domain(source);return source;
}
export function dromosPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if(source.includes('<|'))return [];const a=[...source];if(a.length>SCALARS)return [];const {sa,inv,lcp}=dromosSuffixes(a),plans:{min:number;folded:string;message:string;tokens:number;copies:number;forward:number;overlap:number}[]=[];
 for(const min of [8,16,32]){const rows:DromosRow[]=[];let literal='',copies=0,forward=0,overlap=0;
  for(let i=0;i<a.length;){const r=inv[i],n=lcp[r],p=r?sa[r-1]:-1;const take=n>=min&&countTokensExact(JSON.stringify([p,n]),enc)<countTokensExact(JSON.stringify(a.slice(i,i+n).join('')),enc);
   if(take){if(literal){rows.push(literal);literal='';}rows.push([p,n]);copies++;forward+=Number(p>i);overlap+=Number(Math.max(i,p)<Math.min(i+n,p+n));i+=n;}else literal+=a[i++];}
  if(literal)rows.push(literal);if(rows.length>ROWS)continue;const folded=JSON.stringify(rows);if(folded.length>WIRE||plans.some(p=>p.folded===folded))continue;
  if(dromosUndo(folded)!==source)throw Error('DROMOS inverse');const message=DROMOS_KEY+folded;plans.push({min,folded,message,tokens:countTokensExact(message,enc),copies,forward,overlap});
 }return plans.sort((a,b)=>a.tokens-b.tokens||a.min-b.min);
}
export function dromosRead(message:string,parent:(s:string)=>string=s=>s){if(message.length>WIRE+2000||!message.startsWith(DROMOS_KEY))throw Error('DROMOS contract');return dromosUndo(parent(message.slice(DROMOS_KEY.length)));}
