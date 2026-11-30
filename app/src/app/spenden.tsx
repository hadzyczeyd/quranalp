import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DonateStatus } from '@/components/Donate';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card } from '@/components/ui';
import { ALL_DONATION_SKUS, DONATION_LABELS, DONATION_MORE_SKUS, DONATION_SKUS, useDonate } from '@/lib/donate';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { C, F } from '@/theme';

/**
 * „Wertschätzung zeigen“: freiwilliges Trinkgeld (1, 11, 21 € · „Anderer Betrag“: 33, 50, 100 €) über Google Play.
 * Schaltet nichts frei, keine Zakat/Sadaqa. Google Play erlaubt keinen frei eingegebenen Betrag.
 */
export default function Donate() {
  const { state, prices, canGive, give } = useDonate(ALL_DONATION_SKUS);
  const [more, setMore] = useState(false);
  const amount = (sku: string) => {
    const off = !canGive(sku);
    return (
      <Pressable key={sku} disabled={off} onPress={() => give(sku)} accessibilityRole="button" accessibilityState={{ disabled: off }}
        accessibilityLabel={tr('Donate {p}', { p: prices[sku] ?? DONATION_LABELS[sku] })}
        style={({ pressed }) => [s.amount, off && s.amountOff, pressed && !off && { transform: [{ translateY: 2 }] }]}>
        <Text style={[s.amountText, off && { color: C.inkSoft }]}>{prices[sku] ?? DONATION_LABELS[sku]}</Text>
      </Pressable>
    );
  };
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <View style={s.head}>
        <Ionicons name="heart" size={40} color={C.pri} />
        <Text style={s.h1}>{tr('Support QuranALP')}</Text>
      </View>
      <Body>{tr('QuranALP is free and works completely offline – without ads and without a subscription. If you would like to support the project, you can donate any amount you choose.')}</Body>

      <View style={s.grid}>{DONATION_SKUS.map(amount)}</View>
      {more ? <View style={s.grid}>{DONATION_MORE_SKUS.map(amount)}</View> : (
        <Btn kind="secondary" small title={tr('Other amount')} onPress={() => setMore(true)} />
      )}

      <DonateStatus state={state} />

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
  amount: { minWidth: 92, flexGrow: 1, flexBasis: 0, minHeight: 64, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.pri, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  amountOff: { borderColor: C.line },
  amountText: { fontFamily: F.bold, fontSize: 22, color: C.pri },
  label: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  small: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
});
