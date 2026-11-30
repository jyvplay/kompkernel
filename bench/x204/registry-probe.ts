import { codecEntries } from '../../src/lib/omega/registry';
const entries = codecEntries();
const e = entries.find(x => x.key === 'prologos');
if (!e) { console.log('MISSING prologos entry'); process.exit(2); }
console.log('found entry, family', (e as any).family, 'fidelity', (e as any).fidelity);
const text = 'NAME READY STATUS RESTARTS AGE\nnginx 1/1 Running 3 12d\nnginx 1/1 Running 3 12d\nnginx 1/1 Running 3 12d\nnginx 1/1 Running 3 12d\n';
(e as any).run(text, 'o200k_base').then((r: any) => {
  console.log('output tokens', r.oneChat, 'note', r.note);
  console.log('decoded===source:', r.decoded === text);
  console.log('head:', JSON.stringify(String(r.output).split('\n')[0]));
});
