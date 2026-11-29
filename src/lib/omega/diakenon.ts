/** X199 DIAKENON: two-sided, uniquely determined historical gap references.
 * Experimental/unwired. Context-addressed copying ancestry, not certified novel.
 * Unlike DEIKTIS, no copy length/address is transmitted; the next literal supplies
 * the right anchor. Unlike field anchoring, references can cross line boundaries.
 */
import {countTokensExact,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
const CAP=6000,GAP=256;
export function diakenonKey(k:number){if(![8,16].includes(k))throw Error('DIAKENON width');return `Decode payload first. JSON strings append literally. null copies the unique nonempty string of at most 256 Unicode characters found between the last ${k} output characters and the first ${k} characters of the NEXT literal string, in already emitted output. Consider all occurrences; differing gap strings or no match are invalid. Anchors themselves are not copied. Print only.\n`;}
function domain(s:string){if(!isUtf8TransportStable(s)||[...s].length>CAP)throw Error('DIAKENON domain');}
/** Prefix-only search, all matching gaps, equality rather than first-match choice. */
export function diakenonGap(prefix:string,right:string,k:number):string|null{
 diakenonKey(k);domain(prefix);const a=[...prefix],r=[...right].slice(0,k);if(a.length<k||r.length<k)return null;const left=a.slice(-k).join('');let result:string|null=null;
 for(let p=0;p+k<a.length;p++){if(a.slice(p,p+k).join('')!==left)continue;for(let n=1;n<=GAP&&p+k+n+k<=a.length;n++){
  if(a.slice(p+k+n,p+k+n+k).join('')!==r.join(''))continue;const gap=a.slice(p+k,p+k+n).join('');if(result!==null&&result!==gap)return null;result=gap;
 }}return result;
}
export function diakenonUndo(folded:string,k:number){diakenonKey(k);if(folded.length>60000||!isUtf8TransportStable(folded))throw Error('DIAKENON wire');const rows:unknown=JSON.parse(folded);if(!Array.isArray(rows)||rows.length>6001)throw Error('DIAKENON rows');let out='';
 for(let i=0;i<rows.length;i++){const row=rows[i];if(typeof row==='string')out+=row;else{if(row!==null||typeof rows[i+1]!=='string')throw Error('DIAKENON next literal');const gap=diakenonGap(out,rows[i+1] as string,k);if(gap===null)throw Error('DIAKENON missing/ambiguous gap');out+=gap;}domain(out);}return out;
}
export function diakenonPlans(source:string,enc:EncodingName='o200k_base'){
 domain(source);if(source.includes('<|'))return [];const a=[...source],plans:{k:number;folded:string;message:string;tokens:number;sites:number}[]=[];
 for(const k of [8,16]){const rows:(string|null)[]=[],last=new Map<string,number>();let literal='',sites=0;
  for(let i=0;i<a.length;){let n=0;if(i>=k&&i+k<a.length){const left=a.slice(i-k,i).join(''),p=last.get(left);
   if(p!==undefined){let m=0;while(m<GAP&&p+m<i&&i+m+k<=a.length&&a[p+m]===a[i+m])m++;
    // Bounded proposals; full decoder's all-occurrence test is the authority.
    for(const len of [...new Set([m,m-k,64,32,16])].sort((x,y)=>y-x)){if(len<16||len>m||i+len+k>a.length)continue;
     if(diakenonGap(a.slice(0,i).join(''),a.slice(i+len,i+len+k).join(''),k)===a.slice(i,i+len).join('')){n=len;break;}}
   }}
   if(n){if(literal){rows.push(literal);literal='';}rows.push(null);sites++;const end=i+n+k;while(i<end){if(i>=k)last.set(a.slice(i-k,i).join(''),i);if(i>=end-k)literal+=a[i];i++;}}
   else{if(i>=k)last.set(a.slice(i-k,i).join(''),i);literal+=a[i++];}
  }if(literal)rows.push(literal);if(!sites)continue;const folded=JSON.stringify(rows);if(diakenonUndo(folded,k)!==source)throw Error('DIAKENON inverse');const message=diakenonKey(k)+folded;plans.push({k,folded,message,tokens:countTokensExact(message,enc),sites});
 }return plans.sort((a,b)=>a.tokens-b.tokens||a.k-b.k);
}
