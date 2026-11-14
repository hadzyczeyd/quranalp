// Pipeline sadržaja za "Handhold Darajah" — model OBLIKA RIJEČI (QAC-Formen / QAC Forms, 975 oblika, 20 grupa).
//
// Ulazi (data/sources/, ne idu u git):
//   en_forms/QAC_Forms_G01..G20.json   engleski paket korisnika (meaning_en, context_en, target_en)
//   quranic-corpus-morphology-0.4.txt, qac2-word-by-word.txt, quran-uthmani.txt (vidi quran.mjs)
//   english_saheeh.csv                 Saheeh International (QuranEnc) — cijeli ajet na engleskom, bez izmjena
//   qac2-chapters.json                 nazivi sura
// Izlaz: app/src/content/{lessons,levels,surahs}.json + app/src/content/text/en.json
// (Njemačka verzija je posebna aplikacija; isti oblici i ajeti, paket QAC_Formen_DE.)
// Lekcija = jedan oblik; nivo = jedna grupa (G01–G20); nivo je podijeljen na dionice od 10 oblika s kampom iza svake.
// Primjeri idu redom: El-Fatiha, zatim sure od 114 unazad (odluka korisnika).
//
// Pokretanje (iz "C:\arabic app"):  node content/build.mjs

import fs from 'node:fs';
import path from 'node:path';

import { LEVEL_NAMES, ROOT, SRC, ayahWords, fail, read, sectionsOf, surahRank } from './quran.mjs';

const OUT = path.join(ROOT, 'app', 'src', 'content');

function loadPackage(dir) {
  const groups = [];
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter((x) => /_G\d\d_/.test(x) && x.endsWith('.json')).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(SRC, dir, f), 'utf8'));
    groups.push({ group: j.report.group, forms: j.FORMS, examples: j.EXAMPLES });
  }
  return groups;
}
const EN = loadPackage('en_forms');
if (EN.length !== 20) fail(`očekivano 20 grupa, ima ${EN.length}`);

// ---------- Saheeh International (QuranEnc) — cijeli ajet na engleskom ----------
const saheeh = new Map();
{
  const csv = read('english_saheeh.csv');
  const body = csv.slice(csv.indexOf('\nid,sura,aya,translation') + 1);
  const rows = []; let row = []; let cur = ''; let q = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (q) { if (c === '"') { if (body[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && body[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const h = rows.shift();
  const iS = h.indexOf('sura'), iA = h.indexOf('aya'), iT = h.indexOf('translation');
  for (const r of rows) if (r[iS]) saheeh.set(`${r[iS]}:${r[iA]}`, r[iT]);
  if (saheeh.size !== 6236) fail(`Saheeh International: ${saheeh.size} ajeta umjesto 6236`);
}
// oznake fusnota [2] se ne prikazuju; tekst prijevoda ostaje netaknut
const saheehText = (ref) => saheeh.get(ref).replace(/\[\d+\]/g, '').replace(/\s{2,}/g, ' ').trim();

const skel = (s) => s.replace(/[\u064B-\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا');
const short = (m) => m.split(';')[0].trim(); // kratko značenje (za "spoji parove")

const lessons = [];
const levels = [];
const text = { en: { levels: [], forms: {}, ex: {}, verses: {} } };
let skipped = 0, targetMismatch = 0;

EN.forEach((g, gi) => {
  const n = gi + 1;
  const ids = [];
  for (const f of g.forms) {
    const key = f.form_id.replace('QAC-', ''); // "F0001"
    const exs = g.examples.filter((e) => e.form_id === f.form_id)
      .sort((x, y) => surahRank(x.surah) - surahRank(y.surah) || x.ayah - y.ayah || x.target_word_position - y.target_word_position);
    const examples = [];
    for (const e of exs) {
      const ref = `${e.surah}:${e.ayah}`;
      let aw = ayahWords(e.surah, e.ayah, e.start_word, e.end_word);
      if (!aw) {
        // Tanzil i QAC različito dijele riječi u ovom ajetu: uzmi arapski tekst iz paketa ako se broj riječi slaže
        const ws = e.arabic_text.split(' ').filter((x) => x && x.replace(/[\u06D6-\u06ED]/g, ''));
        if (ws.length !== e.end_word - e.start_word + 1) { skipped++; continue; }
        aw = { words: ws.map((ar, i) => ({ loc: `${ref}:${e.start_word + i}`, ar, lemmas: [], gloss: '' })), total: e.end_word };
      }
      const focus = `${ref}:${e.target_word_position}`;
      const words = aw.words.map((w) => ({ loc: w.loc, ar: w.ar, lemmas: w.loc === focus ? [key] : [], gloss: w.gloss }));
      const tw = words.find((w) => w.loc === focus);
      if (!tw) fail(`${e.example_id}: ciljna riječ nije u izvodu`);
      if (skel(tw.ar) !== skel(e.target_word_ar)) targetMismatch++;
      examples.push({ id: e.example_id.replace('QAC-', ''), ref, surah: e.surah, ayah: e.ayah, partial: !e.whole_ayah, words, focus });
      text.en.ex[e.example_id.replace('QAC-', '')] = [e.context_en, e.target_en];
      text.en.verses[ref] = saheehText(ref);
    }
    if (!examples.length) fail(`${f.form_id} nema nijedan primjer`);
    const id = `f-${f.rank}`;
    lessons.push({ id, level: n, rank: f.rank, title: f.form_ar, key, freq: f.frequency, examples });
    text.en.forms[key] = { meaning: f.meaning_en, short: short(f.meaning_en), pos: (f.pos_qac || f.category).toLowerCase(), grammar: f.grammar_en };
    ids.push(id);
  }
  const first = g.forms[0].rank, last = g.forms[g.forms.length - 1].rank;
  levels.push({ n, group: g.group, lessons: ids, sections: sectionsOf(ids) });
  text.en.levels.push({ name: LEVEL_NAMES.en[gi], subtitle: `Words ${first}–${last} by frequency` });
});

const surahs = Object.fromEntries(JSON.parse(read('qac2-chapters.json')).map((c) => [c.chapterNumber, { name: c.phonetic, en: c.translation }]));

fs.mkdirSync(path.join(OUT, 'text'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'lessons.json'), JSON.stringify(lessons));
fs.writeFileSync(path.join(OUT, 'levels.json'), JSON.stringify(levels));
fs.writeFileSync(path.join(OUT, 'surahs.json'), JSON.stringify(surahs));
fs.writeFileSync(path.join(OUT, 'text', 'en.json'), JSON.stringify(text.en));
for (const old of ['lemmas.json', 'text/de.json']) fs.rmSync(path.join(OUT, old), { force: true });
const exCount = lessons.reduce((s, l) => s + l.examples.length, 0);
console.log(`Oblika: ${lessons.length}; nivoa: ${levels.length}; dionica: ${levels.reduce((s, l) => s + l.sections.length, 0)}; primjera: ${exCount}; preskočeno: ${skipped}; ciljna riječ drugačije napisana: ${targetMismatch}`);
