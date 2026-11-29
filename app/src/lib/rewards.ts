/**
 * Jednostavan i povezan sistem nagrada (odluka autorice, 22.11.2026):
 *   Lektion → Fähnchen (1–3, ocjena) → isto toliko Bergkristalle
 *   Bergkristalle → Hüttenkiosk na odmorištu (hrana i piće, za zabavu) i nove Wanderschuhe (boja na stazi)
 * Höhenmeter su samo visina na stazi; nema ranga, XP-bodova, Rückenwinda ni Regenjacke.
 */

/** Bergkristalle: 1 Fähnchen = 1 💎; ponavljanje +2; versteil novo naučen napamet +1 */
// ponavljanje: na početnoj stranici i na odmorištu +2, na kraju etape (riječi cijele etape) +5
export const GEMS = { review: 2, memo: 1, camp: 2, stageReview: 5 } as const;

export type KioskKind = 'fruit' | 'drink' | 'food';
export interface KioskItem { id: string; emoji: string; name: string; price: number; kind: KioskKind }
/** Hüttenkiosk: 15 stvari; na svakom odmorištu ponuda je uvijek 1 voće + 1 piće + 1 jelo (nasumično). */
export const KIOSK: KioskItem[] = [
  { id: 'apfel', emoji: '🍎', name: 'Apple', price: 2, kind: 'fruit' },
  { id: 'banane', emoji: '🍌', name: 'Banana', price: 2, kind: 'fruit' },
  { id: 'orange', emoji: '🍊', name: 'Orange', price: 2, kind: 'fruit' },
  { id: 'wasser', emoji: '💧', name: 'Water', price: 2, kind: 'drink' },
  { id: 'tee', emoji: '🍵', name: 'Tea', price: 3, kind: 'drink' },
  { id: 'saft', emoji: '🧃', name: 'Juice', price: 4, kind: 'drink' },
  { id: 'kaffee', emoji: '☕', name: 'Coffee', price: 5, kind: 'drink' },
  { id: 'kakao', emoji: '🥛', name: 'Cocoa', price: 5, kind: 'drink' },
  { id: 'kekse', emoji: '🍪', name: 'Biscuits', price: 4, kind: 'food' },
  { id: 'schokolade', emoji: '🍫', name: 'Chocolate', price: 4, kind: 'food' },
  { id: 'toast', emoji: '🍞', name: 'Toast', price: 6, kind: 'food' },
  { id: 'kaesebrot', emoji: '🥪', name: 'Cheese sandwich', price: 7, kind: 'food' },
  { id: 'pommes', emoji: '🍟', name: 'Fries', price: 8, kind: 'food' },
  { id: 'pizza', emoji: '🍕', name: 'Pizza', price: 10, kind: 'food' },
  { id: 'kebab', emoji: '🥙', name: 'Kebab', price: 12, kind: 'food' },
];
export const kioskItem = (id: string) => KIOSK.find((k) => k.id === id);
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
/** ponuda za jedno odmorište: uvijek jedno voće, jedno piće i jedno jelo */
export function kioskOffer(): KioskItem[] {
  return (['fruit', 'drink', 'food'] as const).map((k) => pick(KIOSK.filter((it) => it.kind === k)));
}

export interface BootColor { id: string; name: string; price: number; upper: string; shade: string; heel: string }
/** Wanderschuhe: boja cipela na stazi. Narandžaste su od početka. */
export const BOOTS: BootColor[] = [
  { id: 'orange', name: 'Orange', price: 0, upper: '#F7A21B', shade: '#F59A1A', heel: '#F37E1F' },
  { id: 'rot', name: 'Red', price: 30, upper: '#E5484D', shade: '#D93D43', heel: '#B8323A' },
  { id: 'blau', name: 'Blue', price: 30, upper: '#3B82D6', shade: '#3274C2', heel: '#2860A6' },
  { id: 'gruen', name: 'Green', price: 40, upper: '#3FA659', shade: '#37964F', heel: '#2D7E42' },
  { id: 'lila', name: 'Purple', price: 50, upper: '#8E5CD9', shade: '#7F50C6', heel: '#6A41AA' },
  { id: 'gold', name: 'Gold', price: 80, upper: '#E8C24A', shade: '#DDB43C', heel: '#C69A2A' },
];
export const bootColor = (id: string | undefined) => BOOTS.find((b) => b.id === id) ?? BOOTS[0];
