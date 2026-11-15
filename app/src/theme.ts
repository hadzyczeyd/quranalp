import { LEVELS } from '@/content';

/**
 * "Ledena" tema: hladni plavo-bijeli tonovi, visok kontrast.
 * `pri*` = primarna (ledeno plava) boja; `ok*` = zelena samo za tačne odgovore.
 */
export const C = {
  bg: '#EEF4FA',
  card: '#FFFFFF',
  ink: '#0F2236',
  inkSoft: '#4A6075',
  line: '#D5E2EE',
  lineDark: '#B7CADC',
  pri: '#1F6FB2',
  priDark: '#134E82',
  priSoft: '#E2EEF9',
  priHi: '#C8DFF4',
  ok: '#1C9466',
  okDark: '#136C4A',
  okSoft: '#DCF3E8',
  okHi: '#C2E9D6',
  gold: '#C98A1B',
  goldDark: '#9A6912',
  goldSoft: '#FBEFD6',
  red: '#C0442F',
  redDark: '#8F3222',
  redSoft: '#FBE3DE',
  locked: '#E3EAF1',
  lockedDark: '#C3D0DC',
} as const;

export interface LevelColor { main: string; dark: string; soft: string; sky: string }

/** HSL -> hex */
function hsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Predio etape — određuje pejzaž scene i ukrase uz stazu. */
export type Land = 'tal' | 'wiese' | 'wald' | 'lichtung' | 'alm' | 'hang' | 'fels' | 'hoch' | 'gipfel';
export type EtappeSymbol = 'pin' | 'grass' | 'trees2' | 'trees3' | 'hut' | 'sun' | 'flower' | 'slope' | 'binoculars' | 'rocks' | 'peaks' | 'path' | 'hiker' | 'flag';
export type RestKind = keyof typeof REST;

/**
 * Odmorišta (međukoraci za ponavljanje) prema listi „Pausen – Wiederholungen“.
 * `symbol` je znak etape iz liste na kojoj odmorište stoji (Wiese → Rastplatz, Lichtung → Waldlichtung …),
 * `next` tekst dugmeta koje vodi do njega, `done` naslov kad je završeno.
 */
export const REST: Record<'rast' | 'waldhuette' | 'lichtung' | 'almhuette' | 'berghuette' | 'ziel', { label: string; symbol: EtappeSymbol; next: string; done: string }> = {
  rast: { label: 'Rest stop', symbol: 'grass', next: 'On to the rest stop', done: 'Rest stop reached!' },
  waldhuette: { label: 'Forest hut', symbol: 'hut', next: 'On to the forest hut', done: 'Forest hut reached!' },
  lichtung: { label: 'Forest clearing', symbol: 'sun', next: 'On to the forest clearing', done: 'Forest clearing reached!' },
  almhuette: { label: 'Alpine hut', symbol: 'flower', next: 'On to the alpine hut', done: 'Alpine hut reached!' },
  berghuette: { label: 'Mountain hut', symbol: 'hut', next: 'On to the mountain hut', done: 'Mountain hut reached!' },
  ziel: { label: 'Goal reached', symbol: 'flag', next: 'On to the goal', done: 'Goal reached!' },
};

/**
 * 20 etapa „Quran-Wortwanderung“ (lista NAZIVI): predio, simbol, odmorište i boja.
 * Boja prati pejzaž: zelena dolina i livade → tamna šuma → žućkasta alm → zeleni obronak →
 * sivo-plavo stijenje → ledeno plavi vrh.
 */
const ETAPPEN: { land: Land; symbol: EtappeSymbol; rest: RestKind; h: number; s: number }[] = [
  { land: 'tal', symbol: 'pin', rest: 'rast', h: 125, s: 0.42 },
  { land: 'wiese', symbol: 'grass', rest: 'rast', h: 100, s: 0.48 },
  { land: 'wald', symbol: 'trees2', rest: 'waldhuette', h: 138, s: 0.42 },
  { land: 'wald', symbol: 'trees3', rest: 'waldhuette', h: 150, s: 0.44 },
  { land: 'wald', symbol: 'hut', rest: 'waldhuette', h: 142, s: 0.38 },
  { land: 'lichtung', symbol: 'sun', rest: 'lichtung', h: 82, s: 0.52 },
  { land: 'wald', symbol: 'trees3', rest: 'waldhuette', h: 152, s: 0.44 },
  { land: 'wald', symbol: 'hut', rest: 'waldhuette', h: 144, s: 0.38 },
  { land: 'alm', symbol: 'flower', rest: 'almhuette', h: 90, s: 0.48 },
  // od Berghang dalje: Berghütte (osim na drugoj Alm)
  { land: 'hang', symbol: 'slope', rest: 'berghuette', h: 160, s: 0.4 },
  { land: 'hang', symbol: 'binoculars', rest: 'berghuette', h: 172, s: 0.42 },
  { land: 'alm', symbol: 'flower', rest: 'almhuette', h: 92, s: 0.48 },
  { land: 'hang', symbol: 'slope', rest: 'berghuette', h: 165, s: 0.4 },
  { land: 'fels', symbol: 'rocks', rest: 'berghuette', h: 195, s: 0.22 },
  { land: 'hoch', symbol: 'hut', rest: 'berghuette', h: 200, s: 0.28 },
  { land: 'hoch', symbol: 'peaks', rest: 'berghuette', h: 208, s: 0.36 },
  { land: 'hoch', symbol: 'hut', rest: 'berghuette', h: 204, s: 0.3 },
  { land: 'gipfel', symbol: 'path', rest: 'berghuette', h: 212, s: 0.4 },
  { land: 'gipfel', symbol: 'hiker', rest: 'berghuette', h: 220, s: 0.42 },
  { land: 'gipfel', symbol: 'flag', rest: 'berghuette', h: 228, s: 0.45 },
];

export const etappeOf = (n: number) => ETAPPEN[Math.min(ETAPPEN.length, Math.max(1, n)) - 1];

/** Boja nivoa (etape) iz tabele iznad. */
export function levelColor(n: number): LevelColor {
  const { h, s } = etappeOf(n);
  return { main: hsl(h, s, 0.36), dark: hsl(h, s + 0.04, 0.25), soft: hsl(h, s, 0.93), sky: hsl(h, s + 0.1, 0.86) };
}

/** Boja tla uz stazu po predjelu (nježni tonovi): dolina i livada zelenkasto, šuma tamnije, stijene sivo, vrh ledeno. */
const GROUND: Record<Land, string> = {
  tal: '#E6F2D9', wiese: '#EDF5D5', wald: '#DCEDDB', lichtung: '#F0F5D6', alm: '#EBF4D3',
  hang: '#E1EEDC', fels: '#E8ECEE', hoch: '#ECF2F7', gipfel: '#F1F5FA',
};
export const groundOf = (n: number) => GROUND[etappeOf(n).land];

/** Odmorište `k`. međukoraka etape `n`; zadnje na zadnjoj etapi je cilj. */
export function restOf(n: number, last = false) {
  return REST[last && n >= LEVELS.length ? 'ziel' : etappeOf(n).rest];
}
/** Odmorište kampa (međukoraka) `c`. */
export const restOfCamp = (c: { level: number; k: number }) => restOf(c.level, c.k === LEVELS[c.level - 1]?.sections.length);

/** Visina nivoa: vrh zadnjeg nivoa je na 8.848 m. */
export const altitudeOf = (n: number) => Math.round((8848 * n) / Math.max(1, LEVELS.length) / 10) * 10;
// Intl formateri se prave jednom (skupo ih je praviti pri svakom iscrtavanju)
const NUM = new Intl.NumberFormat('de');
export const fmtNum = (n: number) => NUM.format(n);
export const altitudeLabel = (n: number) => `${NUM.format(altitudeOf(n))} m`;
const MONTH_YEAR = new Intl.DateTimeFormat('de', { month: 'long', year: 'numeric' });
/** "2026-11-09" -> "November 2026" */
export const monthYear = (day: string) => { const [y, m] = day.split('-').map(Number); return MONTH_YEAR.format(new Date(y, m - 1, 1)); };

export const F = {
  arabic: 'AmiriQuran_400Regular',
  text: 'Montserrat_400Regular',
  medium: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

/** Veličine teksta prema postavci korisnika. */
export const FONT_SCALES = [
  { key: 'm', label: 'Medium', scale: 1 },
  { key: 'l', label: 'Large', scale: 1.2 },
  { key: 'xl', label: 'Largest', scale: 1.45 },
] as const;
export type FontScaleKey = (typeof FONT_SCALES)[number]['key'];

export const scaleOf = (k: FontScaleKey) => FONT_SCALES.find((s) => s.key === k)?.scale ?? 1;
