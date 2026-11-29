/** X195 TOMOGRAFI: graph-cut proposals for joint grammar elimination.
 * Classical submodular energy/min-cut ancestry. Same CHIRON wire; a new search
 * implementation, NOT an established novel coding primitive or native proof.
 */
import {countTokens,type EncodingName} from './bpe';
import {isUtf8TransportStable} from './utf8-wire';
import {chironDecode,chironOpsUsed,chironParseTape,chironInScript} from './chiron';
export type AttractivePair=[number,number,number];
/** Exact minimizer of sum a_i*x_i + sum c_ij*x_i*x_j, c_ij<=0.
 * x=1 is source side. Doubled integral capacities avoid half-integral edges.
 */
export function tomografiCut(a:number[],pairs:AttractivePair[]):number[]{
 const n=a.length;if(n>64||a.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1e8))throw Error('TOMOGRAFI unary');
 const u=a.map(x=>2*x),s=n,t=n+1,g:{to:number;rev:number;cap:number}[][]=Array.from({length:n+2},()=>[]);
 const edge=(v:number,w:number,c:number)=>{const p={to:w,rev:g[w].length,cap:c},q={to:v,rev:g[v].length,cap:0};g[v].push(p);g[w].push(q);};
 for(const [i,j,c] of pairs){if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||j>=n||i>=j||!Number.isSafeInteger(c)||c>0||c < -1e8)throw Error('TOMOGRAFI pair');u[i]+=c;u[j]+=c;edge(i,j,-c);edge(j,i,-c);}
 for(let i=0;i<n;i++)if(u[i]>=0)edge(i,t,u[i]);else edge(s,i,-u[i]);
 for(;;){const level=Array(n+2).fill(-1),q=[s];level[s]=0;for(let k=0;k<q.length;k++)for(const e of g[q[k]])if(e.cap>0&&level[e.to]<0){level[e.to]=level[q[k]]+1;q.push(e.to);}if(level[t]<0)break;
  const at=Array(n+2).fill(0);const send=(v:number,f:number):number=>{if(v===t)return f;for(;at[v]<g[v].length;at[v]++){const e=g[v][at[v]];if(e.cap<=0||level[e.to]!==level[v]+1)continue;const d=send(e.to,Math.min(f,e.cap));if(d){e.cap-=d;g[e.to][e.rev].cap+=d;return d;}}return 0;};while(send(s,Number.MAX_SAFE_INTEGER)){}
 }
 const seen=new Set([s]),q=[s];for(let k=0;k<q.length;k++)for(const e of g[q[k]])if(e.cap>0&&!seen.has(e.to)){seen.add(e.to);q.push(e.to);}return a.flatMap((_,i)=>seen.has(i)?[i]:[]);
}
const CAP=50000;
type Rule={g:string;v:string};
export function tomografiTrial(message:string,source:string,enc:EncodingName='o200k_base',limit=48){
 if(!Number.isInteger(limit)||limit<1||limit>64)throw Error('TOMOGRAFI pool');
 const key=['¶ k=v. expand repeatedly; print only.\n','Before ¶ k=v. expand repeatedly; print only.\n'].find(k=>message.startsWith(k+'§'));
 if(!key||message.length>CAP||source.length>CAP||message.includes('<|')||!isUtf8TransportStable(message)||!isUtf8TransportStable(source))return null;
 const wire=message.slice(key.length),ops=chironOpsUsed(wire),cut=wire.indexOf('¶');if(!ops.script||ops.rep||ops.fill||ops.range||ops.split||cut<2)return null;
 const parsed=chironParseTape(wire.slice(1,cut),ops.script);if(!parsed||parsed.length<2||parsed.length>128)return null;
 const seen=new Set<string>(),expanded=new Map<string,string>();
 for(const r of parsed){if(seen.has(r.glyph)||!r.raw.length||[...r.raw].some(c=>chironInScript(ops.script!,c.codePointAt(0)!)&&!seen.has(c)))return null;let v='';for(const c of r.raw){v+=expanded.get(c)??c;if(v.length>CAP)return null;}expanded.set(r.glyph,v);seen.add(r.glyph);}
 const body=wire.slice(cut+1);let total=0;for(const c of body){if(chironInScript(ops.script,c.codePointAt(0)!)&&!seen.has(c))return null;total+=(expanded.get(c)??c).length;if(total>CAP)return null;}
 if(chironDecode(wire)!==source)return null;
 let rs:Rule[]=parsed.map(r=>({g:r.glyph,v:r.raw})),currentBody=body,best=message,tokens=countTokens(message,enc);const baseTokens=tokens;let prices=0,exactChecks=0;const rounds:any[]=[];
 for(let round=0;round<2;round++){
  const pool=rs.slice(-limit).map(r=>r.g),n=pool.length,cache=new Map<string,{message:string;tokens:number}|null>();const before=tokens;
  const price=(indices:number[])=>{const ids=[...indices].sort((a,b)=>a-b),id=ids.join(',');if(cache.has(id))return cache.get(id)!;
   const removed=new Set(ids.map(i=>pool[i]));let rules=rs.map(r=>({...r})),b=currentBody;
   for(let i=rules.length-1;i>=0;i--){const r=rules[i];if(!removed.has(r.g))continue;b=b.split(r.g).join(r.v);rules.splice(i,1);rules=rules.map(x=>({g:x.g,v:x.v.split(r.g).join(r.v)}));if(b.length+rules.reduce((s,r)=>s+r.v.length,0)>CAP){cache.set(id,null);return null;}}
   if(!rules.length){cache.set(id,null);return null;}const m=key+'§'+rules.map(r=>r.g+r.v).join('')+'¶'+b;const p={message:m,tokens:countTokens(m,enc)};prices++;cache.set(id,p);return p;
  };
  let chosen:number[]=[];const accept=(ids:number[],kind:string)=>{const p=price(ids);if(p&&p.tokens<tokens){exactChecks++;if(chironDecode(p.message.slice(key.length))!==source)throw Error('TOMOGRAFI inverse');best=p.message;tokens=p.tokens;chosen=[...ids];moves.push({kind,removed:ids.map(i=>pool[i]),tokens});}};
  const moves:any[]=[],unary=pool.map((_,i)=>(price([i])?.tokens??before+CAP)-before),pairs:AttractivePair[]=[],positive:AttractivePair[]=[];
  for(let i=0;i<n;i++)accept([i],'singleton');
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const p=price([i,j]);if(!p)continue;const c=p.tokens-before-unary[i]-unary[j];if(c<0)pairs.push([i,j,c]);if(c>0)positive.push([i,j,c]);accept([i,j],'pair');}
  let proposals=0;
  for(const lambda of [-16,-8,-4,-2,-1,0,1,2,4,8,16])for(let orientation=0;orientation<3;orientation++){
   const a=unary.map(x=>x+lambda);
   // Drop repulsive interactions, or majorize each by c*x_i / c*x_j.
   if(orientation)for(const [i,j,c] of positive)a[orientation===1?i:j]+=c;
   const ids=tomografiCut(a,pairs);proposals++;accept(ids,'cut:'+lambda+':'+orientation);
  }
  rounds.push({n,negativePairs:pairs.length,positivePairs:positive.length,proposals,before,after:tokens,moves});
  if(tokens===before)break;
  const w=best.slice(key.length),k=w.indexOf('¶'),r=chironParseTape(w.slice(1,k),ops.script)!;rs=r.map(x=>({g:x.glyph,v:x.raw}));currentBody=w.slice(k+1);
 }
 return {message:best,tokens,baseTokens,prices,exactChecks,rounds,exact:chironDecode(best.slice(key.length))===source,native:'NOT_RUN'};
}
