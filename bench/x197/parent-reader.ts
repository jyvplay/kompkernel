/** Test-only message reader extension for two already-existing OURA envelopes.
 * No original source, encoder state or trial metadata is available here.
 */
import {grammikosParentRead} from '../../src/lib/omega/grammikos-parent';
import {antikleisParentRead} from '../../src/lib/omega/antikleis-parent';
import {isUtf8TransportStable} from '../../src/lib/omega/utf8-wire';
function bounded(s:string){if(s.length>50000||!isUtf8TransportStable(s))throw Error('X197 parent cap');return s;}
export function parentRead(message:string){bounded(message);
 const marked=/^¶k=v expand repeatedly After ~, a number has ([.,]) before its last ([1-6]) digits\. print only\.\n/.exec(message);
 const bare=/^¶k=v expand repeatedly ([2-9])\+ digits: dot the last ([1-6])\. print only\.\n/.exec(message);
 const explicit=/^¶k=v expand repeatedly Digits of ([2-9])\+: ([.,]) goes before the last ([1-6]) digits\. print only\.\n/.exec(message);
 if(!marked&&!bare&&!explicit)return grammikosParentRead(message);
 const head=(marked??bare??explicit)!,wire=message.slice(head[0].length);if(!wire.startsWith('§'))throw Error('X197 dictionary required');
 const body=bounded(antikleisParentRead('Before ¶ k=v. expand repeatedly; print only.\n'+wire));
 if(marked){const n=+marked[2];if(/~(?![0-9])/.test(body))throw Error('X197 malformed numeric marker');return bounded(body.replace(/~([0-9]+)/g,(_,d:string)=>{if(d.length<=n)throw Error('X197 short numeral');return d.slice(0,-n)+marked[1]+d.slice(-n);}));}
 const min=Number((bare??explicit)![1]),n=Number(bare?bare[2]:explicit![3]),sep=bare?'.':explicit![2];if(min<=n)throw Error('X197 invalid bare threshold');return bounded(body.replace(/[0-9]+/g,d=>d.length>=min?d.slice(0,-n)+sep+d.slice(-n):d));
}
