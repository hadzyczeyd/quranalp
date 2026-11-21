import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Body, Btn, Card } from '@/components/ui';
import { DONATION_LABELS, DONATION_SKUS, iapModule } from '@/lib/donate';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { C, F } from '@/theme';

type State = 'loading' | 'ready' | 'unavailable' | 'busy' | 'thanks' | 'error';

/** Spenden: freiwillige Unterstützung ab 1 € über Google Play. Schaltet nichts frei, keine Zakat/Sadaqa. */
export default function Donate() {
  // bez nativnog modula (web, Expo Go) odmah napomena
  const [state, setState] = useState<State>(() => (iapModule() ? 'loading' : 'unavailable'));
  const [prices, setPrices] = useState<Record<string, string>>({});
  const alive = useRef(true);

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
            // potrošni proizvod: završi kupovinu, da se isti iznos može donirati ponovo
            await iap.finishTransaction({ purchase, isConsumable: true });
            if (alive.current) setState('thanks');
          } catch {
            if (alive.current) setState('error');
          }
        }));
        subs.push(iap.purchaseErrorListener((e) => {
          if (!alive.current) return;
          setState(e.code === iap.ErrorCode.UserCancelled ? 'ready' : 'error');
        }));
        const products = (await iap.fetchProducts({ skus: [...DONATION_SKUS], type: 'in-app' })) ?? [];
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
  }, []);

  const give = (sku: string) => {
    const iap = iapModule();
    if (!iap || !prices[sku]) return;
    setState('busy');
    iap.requestPurchase({ request: { google: { skus: [sku] } }, type: 'in-app' }).catch(() => {
      if (alive.current) setState('error');
    });
  };

  const canGive = state === 'ready' || state === 'thanks' || state === 'error';
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <View style={s.head}>
        <Ionicons name="heart" size={40} color={C.pri} />
        <Text style={s.h1}>{tr('Support QuranALP')}</Text>
      </View>
      <Body>{tr('QuranALP is free and works completely offline – without ads and without a subscription. If you would like to support the project, you can donate any amount you choose.')}</Body>

      <View style={s.grid}>
        {DONATION_SKUS.map((sku) => {
          const off = !canGive || !prices[sku];
          return (
            <Pressable key={sku} disabled={off} onPress={() => give(sku)} accessibilityRole="button" accessibilityState={{ disabled: off }}
              accessibilityLabel={tr('Donate {p}', { p: prices[sku] ?? DONATION_LABELS[sku] })}
              style={({ pressed }) => [s.amount, off && s.amountOff, pressed && !off && { transform: [{ translateY: 2 }] }]}>
              <Text style={[s.amountText, off && { color: C.inkSoft }]}>{prices[sku] ?? DONATION_LABELS[sku]}</Text>
            </Pressable>
          );
        })}
      </View>

      {state === 'thanks' ? (
        <Card style={s.thanks}><Text style={s.thanksText}>{tr('Thank you for your support! May Allah reward you with good.')}</Text></Card>
      ) : null}
      {state === 'busy' || state === 'loading' ? <Body style={s.note}>{tr('Connecting to Google Play …')}</Body> : null}
      {state === 'error' ? <Body style={s.note}>{tr('The payment could not be completed. Nothing was charged. Please try again.')}</Body> : null}
      {state === 'unavailable' ? <Body style={s.note}>{tr('Donating is only possible in the app installed from Google Play and needs a connection to Google Play at that moment.')}</Body> : null}

      <Card style={{ gap: 8 }}>
        <Text style={s.label}>{tr('Important note')}</Text>
        <Text style={s.small}>{tr('A donation does not unlock any extra features – all content is free for everyone.')}</Text>
        <Text style={s.small}>{tr('The payment is a gift to the developer team. It is not a Zakat or Sadaqa payment, and no receipt is issued for it.')}</Text>
        <Text style={s.small}>{tr('Payment is processed securely by Google Play (e.g. Google Pay, card, PayPal or Play balance – depending on what Google offers in your country). We do not see your payment details.')}</Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { alignItems: 'center', gap: 6, marginTop: 8 },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  amount: { minWidth: 92, flexGrow: 1, minHeight: 64, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.pri, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  amountOff: { borderColor: C.line },
  amountText: { fontFamily: F.bold, fontSize: 22, color: C.pri },
  thanks: { alignItems: 'center' },
  thanksText: { fontFamily: F.bold, fontSize: 17, color: C.pri, textAlign: 'center', lineHeight: 24 },
  note: { color: C.inkSoft, textAlign: 'center', fontSize: 15 },
  label: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  small: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
});
