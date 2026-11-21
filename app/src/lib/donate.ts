import Constants from 'expo-constants';
import { useEffect, useRef, useState } from 'react';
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
/** iznosi na ekranu „Spenden“ (odluka autorice: 3, 5, 10, 20 €); spende_1 je samo „Kaffee“ na kraju etape */
export const DONATION_SKUS = ['spende_3', 'spende_5', 'spende_10', 'spende_20'] as const;
/** „Spendiere uns einen Kaffee“ na kraju etape */
export const COFFEE_SKU = 'spende_1';
/** etape na čijem kraju se pokaže „Spendiere uns einen Kaffee“ (odluka autorice: 4 puta kroz cijeli put) */
export const COFFEE_STAGES = new Set([3, 7, 14, 20]);
/** prikaz dok se cijene iz Google Play ne učitaju (Play pokaže pravu cijenu u lokalnoj valuti) */
export const DONATION_LABELS: Record<string, string> = { spende_1: '1 €', spende_3: '3 €', spende_5: '5 €', spende_10: '10 €', spende_20: '20 €' };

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

export type DonateState = 'loading' | 'ready' | 'unavailable' | 'busy' | 'thanks' | 'error';

/**
 * Veza s Google Play dok je ekran otvoren: cijene, kupovina i završetak kupovine (potrošni proizvod).
 * `give(sku)` pokrene plaćanje; odustajanje vraća stanje na 'ready' bez poruke o grešci.
 */
export function useDonate(skus: readonly string[]) {
  const [state, setState] = useState<DonateState>(() => (iapModule() ? 'loading' : 'unavailable'));
  const [prices, setPrices] = useState<Record<string, string>>({});
  const alive = useRef(true);
  const key = skus.join(',');

  useEffect(() => {
    alive.current = true;
    const iap = iapModule();
    if (!iap) return;
    const subs: { remove: () => void }[] = [];
    (async () => {
      try {
        await iap.initConnection();
        subs.push(iap.purchaseUpdatedListener(async (purchase) => {
          try {
            await iap.finishTransaction({ purchase, isConsumable: true });
            if (alive.current) setState('thanks');
          } catch {
            if (alive.current) setState('error');
          }
        }));
        subs.push(iap.purchaseErrorListener((e) => {
          if (alive.current) setState(e.code === iap.ErrorCode.UserCancelled ? 'ready' : 'error');
        }));
        const products = (await iap.fetchProducts({ skus: key.split(','), type: 'in-app' })) ?? [];
        const map: Record<string, string> = {};
        for (const pr of products as { id: string; displayPrice?: string }[]) if (pr?.id && pr.displayPrice) map[pr.id] = pr.displayPrice;
        if (!alive.current) return;
        setPrices(map);
        setState(Object.keys(map).length ? 'ready' : 'unavailable');
      } catch {
        if (alive.current) setState('unavailable');
      }
    })();
    return () => {
      alive.current = false;
      subs.forEach((x) => x.remove());
      void iap.endConnection().catch(() => {});
    };
  }, [key]);

  const canGive = (sku: string) => !!prices[sku] && (state === 'ready' || state === 'thanks' || state === 'error');
  const give = (sku: string) => {
    const iap = iapModule();
    if (!iap || !canGive(sku)) return;
    setState('busy');
    iap.requestPurchase({ request: { google: { skus: [sku] } }, type: 'in-app' }).catch(() => {
      if (alive.current) setState('error');
    });
  };
  return { state, prices, canGive, give };
}
