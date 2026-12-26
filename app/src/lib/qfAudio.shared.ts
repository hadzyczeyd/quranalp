/** Zajedničko za telefon (qfAudio.ts) i web preview (qfAudio.web.ts). */

/**
 * Ako Quran Foundation povuče dozvolu: postavi na `false` i objavi novu verziju.
 * Tada se pri prvom pokretanju brišu svi preuzeti snimci, a aplikacija koristi samo ugrađeni glas.
 */
export const QF_ALLOWED: boolean = true;
export const QF_KEY = 'hd/qf-audio';
/** obavezna oznaka izvora iz dozvole (doslovno) */
export const QF_CREDIT = 'Quran data provided by Quran Foundation';

export interface QfState {
  /** izbor je učitan */
  ready: boolean;
  on: boolean;
  /** korisnik je već odgovorio na pitanje na početnom ekranu */
  asked: boolean;
  files: number;
  pending: number;
  /** zadnje preuzimanje nije uspjelo (nema interneta ili mjesta) */
  failed: boolean;
}

/**
 * Fajlovi su numerisani po mjestu riječi u ajetu, isto kao naš `loc` (provjereno za svih 15.073 riječi).
 * NE koristiti `audio_url` iz njihovog API-ja: tamo su brojevi poslije znakova za pauzu pomjereni.
 */
export function qfUrl(loc: string): string {
  return `https://audio.qurancdn.com/wbw/${loc.split(':').map((x) => x.padStart(3, '0')).join('_')}.mp3`;
}
