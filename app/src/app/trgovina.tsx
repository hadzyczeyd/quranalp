import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BootIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label } from '@/components/ui';
import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { BOOTS } from '@/lib/rewards';
import { C, F } from '@/theme';

/** Ausrüstung: nove Wanderschuhe (boja cipela na stazi) za Bergkristalle. Ništa se ne kupuje pravim novcem. */
export default function Shop() {
  const p = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <Screen tint="#EEE6FA" footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <View style={s.head}>
        <Text style={s.h1}>{tr('Shop')}</Text>
        <View style={s.balance}>
          <Ionicons name="diamond" size={18} color="#7B4FC9" />
          <Text style={s.balanceN}>{p.gems}</Text>
        </View>
      </View>
      <Text style={s.lead}>{tr('New hiking boots for your path – you wear them from the next stage. Earlier stages keep their colour.')}</Text>

      <Card style={{ gap: 10, padding: 12 }}>
        <Label>{tr('Hiking boots')}</Label>
        <View style={s.grid}>
          {BOOTS.map((b) => {
            const owned = p.ownedBoots.includes(b.id);
            const worn = p.boots === b.id;
            const afford = p.gems >= b.price;
            return (
              <Pressable key={b.id} disabled={worn || (!owned && !afford)} accessibilityRole="button" accessibilityState={{ selected: worn }}
                accessibilityLabel={`${tr(b.name)}, ${owned ? tr('owned') : b.price}`}
                onPress={() => {
                  if (p.buyBoots(b.id)) { buzz.ok(); setMsg(owned ? tr('You are now wearing: {x}', { x: tr(b.name) }) : tr('New boots: {x}!', { x: tr(b.name) })); }
                  else setMsg(tr('Not enough crystals yet.'));
                }}
                style={({ pressed }) => [s.boot, worn && s.bootOn, !owned && !afford && { opacity: 0.5 }, pressed && { transform: [{ translateY: 2 }] }]}>
                <BootIcon size={58} color={b.id} />
                <Text style={s.bootName}>{tr(b.name)}</Text>
                {worn ? <Text style={s.worn}>✓ {tr('wearing')}</Text>
                  : owned ? <Text style={s.owned}>{tr('put on')}</Text>
                    : <View style={s.price}><Ionicons name="diamond" size={12} color="#7B4FC9" /><Text style={s.priceN}>{b.price}</Text></View>}
              </Pressable>
            );
          })}
        </View>
      </Card>
      {msg ? <Text style={s.msg}>{msg}</Text> : null}

      <Card style={{ gap: 6, padding: 12 }}>
        <Label>{tr('How to earn crystals')}</Label>
        <Text style={s.earn}>🚩 {tr('Every flag in a lesson = 1 crystal')}</Text>
        <Text style={s.earn}>🔁 {tr('Review words = +2 crystals')}</Text>
        <Text style={s.earn}>📌 {tr('A part of a verse learned by heart = +1 crystal')}</Text>
        <Text style={s.earn}>🏠 {tr('Spend them at the hut kiosk at every rest stop – or here on new boots.')}</Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 2, borderColor: '#DCCDF4' },
  balanceN: { fontFamily: F.bold, fontSize: 18, color: '#7B4FC9' },
  lead: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boot: { width: '31%', flexGrow: 1, backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, alignItems: 'center', paddingVertical: 8, gap: 2 },
  bootOn: { borderColor: C.ok, backgroundColor: C.okSoft },
  bootName: { fontFamily: F.bold, fontSize: 13, color: C.ink },
  worn: { fontFamily: F.bold, fontSize: 12, color: C.okDark },
  owned: { fontFamily: F.medium, fontSize: 12, color: C.pri },
  price: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  priceN: { fontFamily: F.bold, fontSize: 13, color: '#7B4FC9' },
  msg: { fontFamily: F.bold, fontSize: 15, color: '#7B4FC9', textAlign: 'center' },
  earn: { fontFamily: F.text, fontSize: 14, color: C.ink, lineHeight: 20 },
});
