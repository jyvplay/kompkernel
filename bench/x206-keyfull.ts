import { countTokens } from '../src/lib/omega/bpe';
const drafts: Record<string,string> = {
A: 'spec: r=0-based modeled-row index, top down; a+k*r=a+k printed like a; ~r=r from the last row; t@+ks=t+k sec per row; x|y*=repeat xy; =v=constant; a|b=literal, one per row; ^[P]a|b=P+a,P+b one per row; =B=col-border line; exc i=line i verbatim, 0-based all lines; w=col widths; pad 0=sep-join, 1=| c |width w, 2=| c |.',
B: 'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last row; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=list per row; ^[P]x=P+x per row; =B=border; exc i=verbatim line i (0-based); w=widths; pad 0=sep, 1=| c | w, 2=| c |.',
C: 'spec: a+k*r=a+k row#, r 0-based modeled rows; ~r=from last row; +ks=+k sec; v|w*=cycle; =v=const; s1|s2=list, one per row; ^[P]s=P+s per row; =B=border; exc i=verbatim line i, 0-based; w=col widths; pad 0=sep-joined, 1=| c | padded to w, 2=| c | single-spaced.',
D: 'spec: a+k*r=a+k (r 0-based, modeled rows); ~r=reverse from last row; t@+ks=base+k sec; x|y*=cycle; =v=const; a|b=one per row; ^[P]a|b=P+a,P+b per row; =B=border line; exc i=verbatim line i, 0-based; w=widths; pad 0=sep, 1=| c | padded to w, 2=| c |.',
};
for (const [k,v] of Object.entries(drafts)) console.log(k, countTokens(v,'o200k_base'), 'tok');
const more: Record<string,string> = {
E: 'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=list per row; ^[P]x=P+x per row; =B=border; exc i=verbatim line i, 0-based; w=widths; pad 0=sep, 1=| c | pad w, 2=| c |.',
F: 'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=one per row; ^[P]x=P+x; =B=border; exc i=line i verbatim; w=widths; pad 0=sep, 1=| c | pad w, 2=| c |.',
G: 'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=list per row; ^[P]a|b=P+a,P+b per row; =B=border; exc i=verbatim line i 0-based; w=widths; pad 0=sep, 1=| c | w, 2=| c |.',
H: 'spec: r=0-based modeled row; a+k*r=a+k like a; ~r=from last; t@+ks=+k sec; x|y*=cycle; =v=const; a|b=list/row; ^[P]s=P+s/row; =B=border; exc=verbatim lines, idx 0-based all rows; w=widths; pad 0=sep, 1=| c | w, 2=| c |.',
};
for (const [k,v] of Object.entries(more)) console.log(k, countTokens(v,'o200k_base'), 'tok');
