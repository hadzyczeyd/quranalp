import { Asset } from 'expo-asset';

import { FILES, VERSES, WORDS } from '@/content/wordAudio';
import { needQf, qfUri } from '@/lib/qfAudio';

/**
 * Ugrađeni zvuk: „muallim“ snimci riječi (rade bez interneta).
 * Svaki primjer (ajet ili dio ajeta) je jedan fajl u kojem su riječi jedna za drugom;
 * riječ = njen dio fajla, ajet = cijeli fajl.
 * Pojedinačne riječi: ako je korisnik uključio snimke Quran Foundation (lib/qfAudio), svira preuzeti
 * snimak; dok ga nema, svira ugrađeni. Cijeli ajet je uvijek ugrađeni glas.
 */
export type Sound = number | { uri: string };
/** dio fajla: ugrađeni fajl (broj) ili adresa preuzetog snimka, početak i kraj u ms; za ajet i početak svake riječi */
export interface Clip { file: number | string; start: number; end: number; locs?: string[]; starts?: number[] }

const keyOf = (locs: string[]) => `${locs[0]}-${locs[locs.length - 1]}`;

/** Cijeli primjer (ajet/dio ajeta) kao jedan snimak, ili null ako neka riječ nema snimak. */
export function verseClip(locs: string[]): Clip | null {
  const v = locs.length ? VERSES[keyOf(locs)] : undefined;
  if (!v || v[1] !== 1) return null;
  const starts = v.slice(2, -1);
  // primjer je dio većeg fajla (isti ajet dijele primjeri koji se preklapaju), pa ne počinje nužno od nule
  return { file: v[0], start: starts[0], end: v[v.length - 1], locs, starts };
}

/** Jedna riječ: preuzeti snimak (cijeli fajl), inače ugrađeni. */
export function wordClip(loc: string, inLocs?: string[]): Clip | null {
  const uri = qfUri(loc);
  return uri ? { file: uri, start: 0, end: Infinity } : builtInWordClip(loc, inLocs);
}

/** Ugrađeni snimak riječi. Ako je poznat primjer u kojem se prikazuje, uzima se iz njegovog fajla (već pripremljen). */
export function builtInWordClip(loc: string, inLocs?: string[]): Clip | null {
  if (inLocs) {
    const v = verseClip(inLocs);
    const i = inLocs.indexOf(loc);
    if (v?.starts && i >= 0) return { file: v.file, start: v.starts[i], end: v.starts[i + 1] ?? v.end };
  }
  const w = WORDS[loc];
  return w ? { file: w[0], start: w[1], end: w[2] } : null;
}

// Lokalne kopije ugrađenih fajlova, da dodir odmah zasvira i u Expo Go (gdje fajlovi stižu preko mreže).
const localUri = new Map<number, string>();
export const sourceOf = (file: number | string): Sound => {
  if (typeof file === 'string') return { uri: file };
  const uri = localUri.get(file);
  return uri ? { uri } : FILES[file];
};

/**
 * Unaprijed pripremi fajlove za ove primjere (lista riječi po primjeru) i pojedinačne riječi.
 * Samo kopija fajla, bez pravljenja dodatnih plejera: ranije je `preload()` za svaki fajl pravio
 * Android media dekoder na glavnoj niti, baš dok se otvarala lekcija.
 */
export function preloadAudio(fragments: string[][], words: string[] = []) {
  needQf([...fragments.flat(), ...words]); // preuzmi i snimke pojedinačnih riječi (samo ako je uključeno)
  const files = new Set<number>();
  for (const f of fragments) { const v = verseClip(f); if (typeof v?.file === 'number') files.add(v.file); }
  for (const l of words) { const w = WORDS[l]; if (w) files.add(w[0]); }
  return Promise.all([...files].filter((f) => !localUri.has(f)).map(async (f) => {
    try {
      const a = await Asset.fromModule(FILES[f]).downloadAsync();
      if (a.localUri) localUri.set(f, a.localUri);
    } catch { /* bez pripreme: svira se direktno iz paketa */ }
  }));
}
