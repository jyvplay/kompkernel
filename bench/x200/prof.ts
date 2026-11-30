import fs from 'node:fs';import {tagstackX74Chain} from '../../src/lib/omega/tagstack';
process.env.OMEGA_DET='1';process.env.OMEGA_NO_MEMO='1';process.env.OMEGA_ENGRAM='0';process.env.OMEGA_OURA_MEMO='0';process.env.OMEGA_NO_OROTHESIA='1';
const p=process.argv[2]!;const text=fs.readFileSync(p,'utf8');const t=Date.now();const a=tagstackX74Chain(text,'o200k_base' as any);console.error('ms',Date.now()-t,'tokens',a.messageTokens,'exact',a.decoded===text);process.exit(0);
