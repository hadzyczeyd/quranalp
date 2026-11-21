import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COFFEE_SKU, DONATION_LABELS, useDonate, type DonateState } from '@/lib/donate';
import { tr } from '@/lib/i18n';
import { go } from '@/lib/nav';
import { C, F } from '@/theme';

import { Body, Card } from './ui';

/** Poruka uz donaciju: zahvala, čekanje, greška ili „samo u aplikaciji iz Google Play“. */
export function DonateStatus({ state, hideUnavailable }: { state: DonateState; hideUnavailable?: boolean }) {
  if (state === 'thanks') return <Card style={s.thanks}><Text style={s.thanksText}>{tr('Thank you for your support! May Allah reward you with good.')}</Text></Card>;
  if (state === 'busy') return <Body style={s.note}>{tr('Connecting to Google Play …')}</Body>;
  if (state === 'error') return <Body style={s.note}>{tr('The payment could not be completed. Nothing was charged. Please try again.')}</Body>;
  if (state === 'unavailable' && !hideUnavailable) return <Body style={s.note}>{tr('Donating is only possible in the app installed from Google Play and needs a connection to Google Play at that moment.')}</Body>;
  return null;
}

/**
 * „☕ Spendiere uns einen Kaffee – 3 €“ na kraju etapa 3, 7, 14 i 20 (COFFEE_STAGES; na odmorištima ne).
 * Dodir odmah otvori Google Play plaćanje od 3 €; „Andere Beträge“ vodi na ekran Spenden.
 * Bez Google Play (web, Expo Go) dodir vodi na ekran Spenden, gdje stoji objašnjenje.
 */
export function CoffeeCard() {
  const { state, prices, canGive, give } = useDonate([COFFEE_SKU]);
  const price = prices[COFFEE_SKU] ?? DONATION_LABELS[COFFEE_SKU];
  if (state === 'thanks') return <DonateStatus state={state} />;
  const onPress = () => (canGive(COFFEE_SKU) ? give(COFFEE_SKU) : go('/spenden'));
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={onPress} disabled={state === 'busy'} accessibilityRole="button"
        accessibilityLabel={tr('Buy us a coffee – {p}', { p: price })}
        style={({ pressed }) => [s.coffee, pressed && { transform: [{ translateY: 2 }] }]}>
        <Text style={s.cup}>☕</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{tr('Buy us a coffee – {p}', { p: price })}</Text>
          <Text style={s.sub}>{tr('voluntary · unlocks nothing')}</Text>
        </View>
      </Pressable>
      <Pressable onPress={() => go('/spenden')} accessibilityRole="link" hitSlop={8}>
        <Text style={s.other}>{tr('Other amounts')}</Text>
      </Pressable>
      <DonateStatus state={state} hideUnavailable />
    </View>
  );
}

const s = StyleSheet.create({
  coffee: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 18,
    borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, paddingVertical: 10, paddingHorizontal: 14,
  },
  cup: { fontSize: 28 },
  title: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  sub: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, marginTop: 2 },
  other: { fontFamily: F.medium, fontSize: 14, color: C.pri, textAlign: 'center', textDecorationLine: 'underline' },
  thanks: { alignItems: 'center' },
  thanksText: { fontFamily: F.bold, fontSize: 17, color: C.pri, textAlign: 'center', lineHeight: 24 },
  note: { color: C.inkSoft, textAlign: 'center', fontSize: 15 },
});


