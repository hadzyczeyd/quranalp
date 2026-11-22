/**
 * Jednostavan i povezan sistem nagrada (odluka autorice, 22.11.2026):
 *   Lektion → Fähnchen (1–3, ocjena) → isto toliko Bergkristalle
 *   Bergkristalle → Hüttenkiosk na odmorištu (hrana i piće, za zabavu) i nove Wanderschuhe (boja na stazi)
 * Höhenmeter su samo visina na stazi; nema ranga, XP-bodova, Rückenwinda ni Regenjacke.
 */

/** Bergkristalle: 1 Fähnchen = 1 💎; ponavljanje +2; versteil novo naučen napamet +1 */
export const GEMS = { review: 2, memo: 1 } as const;

export interface KioskItem { id: string; emoji: string; name: string; price: number }
/** Hüttenkiosk: 15 stvari, na svakom odmorištu se nude 3 (nasumično). */
export const KIOSK: KioskItem[] = [
  { id: 'wasser', emoji: '💧', name: 'Water', price: 2 },
  { id: 'apfel', emoji: '🍎', name: 'Apple', price: 2 },
  { id: 'banane', emoji: '🍌', name: 'Banana', price: 2 },
  { id: 'orange', emoji: '🍊', name: 'Orange', price: 2 },
  { id: 'kekse', emoji: '🍪', name: 'Biscuits', price: 4 },
  { id: 'schokolade', emoji: '🍫', name: 'Chocolate', price: 4 },
  { id: 'tee', emoji: '🍵', name: 'Tea', price: 3 },
  { id: 'saft', emoji: '🧃', name: 'Juice', price: 4 },
  { id: 'kaffee', emoji: '☕', name: 'Coffee', price: 5 },
  { id: 'kakao', emoji: '🥛', name: 'Cocoa', price: 5 },
  { id: 'toast', emoji: '🍞', name: 'Toast', price: 6 },
  { id: 'kaesebrot', emoji: '🥪', name: 'Cheese sandwich', price: 7 },
  { id: 'pommes', emoji: '🍟', name: 'Fries', price: 8 },
  { id: 'pizza', emoji: '🍕', name: 'Pizza', price: 10 },
  { id: 'kebab', emoji: '🥙', name: 'Kebab', price: 12 },
];
export const kioskItem = (id: string) => KIOSK.find((k) => k.id === id);
/** 3 različite ponude za jedno odmorište */
export function kioskOffer(n = 3): KioskItem[] {
  const a = [...KIOSK];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n).sort((x, y) => x.price - y.price);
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
