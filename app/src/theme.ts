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

/**
 * Boja nivoa se mijenja kako se penješ: tirkizne šume u podnožju → plavi alpski pojas →
 * ledeno plavi snijeg → indigo/ljubičasti glečer pod vrhom (nijansa 168° → 268°).
 */
export function levelColor(n: number): LevelColor {
  const total = Math.max(1, LEVELS.length);
  const t = total === 1 ? 0 : (n - 1) / (total - 1);
  const h = 168 + t * 100;
  return { main: hsl(h, 0.62, 0.4), dark: hsl(h, 0.66, 0.28), soft: hsl(h, 0.6, 0.93), sky: hsl(h, 0.7, 0.86) };
}

/** Pojas planine za nivo — ikona i naziv zone. */
export function zoneOf(n: number): { name: string; icon: 'leaf' | 'triangle' | 'snow' | 'diamond' } {
  const t = (n - 1) / Math.max(1, LEVELS.length - 1);
  if (t < 0.22) return { name: 'Forest', icon: 'leaf' };
  if (t < 0.45) return { name: 'Alpine', icon: 'triangle' };
  if (t < 0.72) return { name: 'Snow', icon: 'snow' };
  return { name: 'Glacier', icon: 'diamond' };
}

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
