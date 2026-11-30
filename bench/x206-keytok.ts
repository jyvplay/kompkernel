import { SYLLOGE_KEY } from '../src/lib/omega/sylloge';
import { countTokens } from '../src/lib/omega/bpe';
console.log('KEY tokens:', countTokens(SYLLOGE_KEY, 'o200k_base'));
console.log(JSON.stringify(SYLLOGE_KEY));
for (const clause of SYLLOGE_KEY.split('; ')) console.log(countTokens(clause, 'o200k_base'), JSON.stringify(clause));
