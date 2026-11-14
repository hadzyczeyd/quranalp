/**
 * Sadržaj lekcija, generiše ga `content/build.mjs` — JSON se ne uređuje ručno.
 *
 * Model: jedna lekcija = jedan OBLIK riječi (QAC Forms / QAC-Formen, 975 oblika), redom po učestalosti.
 * 20 nivoa (grupe G01–G20), svaki podijeljen na dionice od 10 oblika s kampom (međukorakom) iza svake.
 * Uz oblik idu ajeti u kojima se javlja: El-Fatiha, zatim od sure 114 unazad.
 *
 * Tekstovi (značenja, rečenice primjera, prijevod cijelog ajeta, nazivi nivoa) su u text/en.json;
 * `setLanguage('en')` ih upiše u objekte lekcija pri pokretanju. (Njemačka verzija je posebna aplikacija.)
 *
 * Izvori: Tanzil (arapski), Quranic Arabic Corpus (oblici, raspored riječi, engleske glose),
 * paket korisnika QAC_Forms_EN (značenja i rečenice),
 * Saheeh International (cijeli ajet, QuranEnc.com, bez izmjena teksta).
 */
import lessonsJson from './lessons.json';
import levelsJson from './levels.json';
import surahsJson from './surahs.json';

export type Lang = 'en';

export interface Word {
  /** "surah:verse:word" (QAC numeracija) */
  loc: string;
  ar: string;
  /** ključ oblika za ciljnu riječ primjera (npr. "F0001"); ostale riječi [] */
  lemmas: string[];
  /** značenje riječi u ovom ajetu (ciljna riječ: iz paketa; ostale: QAC glosa) */
  gloss: string;
  /** engleska QAC glosa (izvor) */
  glossEn?: string;
}
export interface Fragment {
  ref: string;
  surah: number;
  ayah: number;
  /** prikazan je samo dio ajeta */
  partial: boolean;
  words: Word[];
  /** prijevod cijelog ajeta (Saheeh International) */
  en: string;
  /** rečenica primjera (radni prijevod iz QAC glosa) i značenje ciljne riječi u njoj */
  ctx?: string;
  target?: string;
}
/** Primjer za oblik; `focus` je mjesto ciljne riječi. */
export interface Example extends Fragment { id: string; focus: string }
export interface Lesson {
  id: string;
  level: number;
  /** mjesto na listi učestalosti */
  rank: number;
  /** arapski oblik */
  title: string;
  /** ključ oblika ("F0001") — za ponavljanje i napredak */
  lemma: string;
  freq: number;
  examples: Example[];
}
export interface LemmaInfo { ar: string; rank: number; freq: number; pos: string; meaning: string; short: string; grammar: string; example: string }
export interface Level { n: number; group: string; name: string; subtitle: string; lessons: string[]; sections: string[][] }
interface Text {
  levels: { name: string; subtitle: string }[];
  forms: Record<string, { meaning: string; short: string; pos: string; grammar: string }>;
  ex: Record<string, [string, string]>;
  verses: Record<string, string>;
}

type RawLesson = Omit<Lesson, 'lemma'> & { key: string };
export const LESSONS: Lesson[] = (lessonsJson as RawLesson[]).map((l) => ({
  id: l.id, level: l.level, rank: l.rank, title: l.title, lemma: l.key, freq: l.freq,
  examples: l.examples.map((e) => ({ ...e, en: '', words: e.words.map((w) => ({ ...w, glossEn: w.gloss })) })),
}));
export const LEVELS: Level[] = (levelsJson as Omit<Level, 'name' | 'subtitle'>[]).map((lv) => ({ ...lv, name: '', subtitle: '' }));
export const LEMMAS: Record<string, LemmaInfo> = {};
export const SURAHS = surahsJson as Record<string, { name: string; en?: string }>;

const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
const LEVEL_BY_LESSON = new Map(LEVELS.flatMap((lv) => lv.lessons.map((id) => [id, lv] as const)));
export const lessonById = (id: string) => BY_ID.get(id);
export const levelOfLesson = (id: string) => LEVEL_BY_LESSON.get(id);
/** Oblici jednog nivoa (za brojač "x / 50"). */
export const levelLemmas = (lv: Level) => lv.lessons.map((id) => BY_ID.get(id)?.lemma).filter((k): k is string => !!k);
export const focusWord = (e: Example) => e.words.find((w) => w.loc === e.focus)!;

// ---------- Kampovi (međukoraci) ----------
export interface Camp { id: string; level: number; k: number; lessons: string[] }
export const CAMPS: Camp[] = LEVELS.flatMap((lv) => lv.sections.map((ls, k) => ({ id: `camp-${lv.n}-${k + 1}`, level: lv.n, k: k + 1, lessons: ls })));
const CAMP_BY_ID = new Map(CAMPS.map((c) => [c.id, c]));
export const campById = (id: string) => CAMP_BY_ID.get(id);
export const isCamp = (id: string) => id.startsWith('camp-');
/** Cijeli put redom: oblici dionice, pa njen kamp, pa sljedeća dionica… */
export const PATH: string[] = LEVELS.flatMap((lv) => lv.sections.flatMap((ls, k) => [...ls, `camp-${lv.n}-${k + 1}`]));
export const levelOfItem = (id: string) => (isCamp(id) ? LEVELS[(campById(id)?.level ?? 1) - 1] : levelOfLesson(id));

/** Prvi kontekst oblika (prvi primjer) — za ponavljanje, napredak i "spoji parove". */
export interface LemmaContext { key: string; lessonId: string; word: Word; fragment: Example; examples: Example[] }
export const LEMMA_CONTEXT: Record<string, LemmaContext> = Object.fromEntries(LESSONS.map((l) => [
  l.lemma, { key: l.lemma, lessonId: l.id, word: focusWord(l.examples[0]), fragment: l.examples[0], examples: l.examples },
]));

// ---------- Jezik ----------
let lang: Lang | null = null;
export const currentLang = (): Lang => lang ?? 'en';

/** Postavi jezik tekstova (značenja, prijevodi, nazivi nivoa). Poziva se prije iscrtavanja aplikacije. */
export function setLanguage(next: Lang) {
  if (lang === next) return;
  lang = next;
  // tekst se učita tek kad zatreba (Metro modul se izvršava pri prvom require)
  const T: Text = require('./text/en.json');
  for (const l of LESSONS) {
    for (const e of l.examples) {
      const [ctx, target] = T.ex[e.id] ?? ['', ''];
      e.en = T.verses[e.ref] ?? '';
      e.ctx = ctx;
      e.target = target;
      for (const w of e.words) w.gloss = w.loc === e.focus ? target : (w.glossEn ?? '');
    }
    const f = T.forms[l.lemma];
    LEMMAS[l.lemma] = { ar: l.title, rank: l.rank, freq: l.freq, pos: f?.pos ?? '', meaning: f?.meaning ?? '', short: f?.short ?? '', grammar: f?.grammar ?? '', example: l.examples[0].focus };
  }
  LEVELS.forEach((lv, i) => { lv.name = T.levels[i]?.name ?? `Level ${lv.n}`; lv.subtitle = T.levels[i]?.subtitle ?? ''; });
  for (const fn of listeners) fn();
}
const listeners = new Set<() => void>();
export const onLanguageChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
setLanguage('en');

export const refLabel = (f: Fragment) => `${SURAHS[String(f.surah)]?.name ?? `Surah ${f.surah}`} ${f.surah}:${f.ayah}`;
