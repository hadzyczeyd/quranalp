import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Freiwillige Spende über Google Play Billing (expo-iap). Keine Paywall: eine Spende schaltet nichts frei.
 * Iznosi su potrošni proizvodi („Verbrauchbar“) koje autorica kreira u Play Console s tačno ovim ID-jevima;
 * svaki se može kupiti više puta (finishTransaction s isConsumable).
 *
 * expo-iap je nativni modul: nema ga na webu ni u Expo Go, pa se učitava tek ovdje i samo na Androidu —
 * bez njega ekran pokaže napomenu umjesto da se aplikacija sruši.
 * Aplikacija i dalje nema dozvolu INTERNET: plaćanje obavlja aplikacija Google Play (dozvola com.android.vending.BILLING).
 */
export const DONATION_SKUS = ['spende_1', 'spende_3', 'spende_5', 'spende_10', 'spende_25'] as const;
/** prikaz dok se cijene iz Google Play ne učitaju (Play pokaže pravu cijenu u lokalnoj valuti) */
export const DONATION_LABELS: Record<string, string> = { spende_1: '1 €', spende_3: '3 €', spende_5: '5 €', spende_10: '10 €', spende_25: '25 €' };

type Iap = typeof import('expo-iap');
let cached: Iap | null | undefined;

export function iapModule(): Iap | null {
  if (cached !== undefined) return cached;
  if (Platform.OS !== 'android' || Constants.executionEnvironment === 'storeClient') return (cached = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require('expo-iap') as Iap;
  } catch {
    cached = null;
  }
  return cached;
}
