// Provjera prijedloga potpunih isticanja (content/highlight/out-N.json) prema rečenicama u aplikaciji.
// Pokretanje (iz korijena projekta): node content/highlight/verify.mjs N
import { readFileSync } from 'node:fs';

const T = JSON.parse(readFileSync('app/src/content/text/de.json', 'utf8'));
const ids = new Set(readFileSync(`content/highlight/in-${process.argv[2]}.txt`, 'utf8').split('\n').map((l) => l.split(' | ')[0]));
const out = JSON.parse(readFileSync(`content/highlight/out-${process.argv[2]}.json`, 'utf8'));
const isL = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
const find = (s, t, occ = 1) => {
  for (let f = 0, n = 0; ;) {
    const i = s.indexOf(t, f);
    if (i < 0) return -1;
    if (!isL(s[i - 1]) && !isL(s[i + t.length]) && ++n === occ) return i;
    f = i + 1;
  }
};
const mark = (c, t, occ = 1) => {
  let o = ''; let pos = 0;
  for (const [k, p] of t.split(' … ').entries()) {
    const r = c.slice(pos); const i = find(r, p, k ? 1 : occ);
    if (i < 0 || !p) return null;
    o += `${r.slice(0, i)}[${p}]`; pos += i + p.length;
  }
  return o + c.slice(pos);
};
let bad = 0; const seen = new Set();
for (const x of out) {
  const e = T.ex[x.id];
  const after = e && mark(e[0], x.target, x.occ);
  if (!e || !ids.has(x.id) || seen.has(x.id) || !x.gloss || !after) { bad++; console.log('FEHLER', JSON.stringify(x), e?.[0]); continue; }
  seen.add(x.id);
  console.log(`${x.id} „${e[3] || e[1]}“ → „${x.gloss}“\n  - ${mark(e[0], e[1], e[4])}\n  + ${after}`);
}
console.log(`${out.length} izmjena, ${bad} grešaka`);
process.exit(bad ? 1 : 0);
