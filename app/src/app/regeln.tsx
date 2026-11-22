import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Btn, Card } from '@/components/ui';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { C, F } from '@/theme';

/** „So funktioniert's“: cijeli sistem nagrada u nekoliko redova (jednostavno i povezano). */
const ROWS: [string, string, string][] = [
  ['🥾', 'Learn words', 'Each word is one step on your path. The path leads through 20 stages from the valley to the summit.'],
  ['👣', 'Stage', 'The number with the footprints at the top shows which stage you are on (1–20).'],
  ['🚩', 'Flags', 'After each lesson you get 1–3 flags: 3 = no mistakes. You can repeat a lesson to get all 3.'],
  ['💎', 'Crystals', 'Every flag gives you 1 crystal. Reviewing words gives +2.'],
  ['🏠', 'Rest stop', 'After every 10 words you reach a rest stop: a short review, then get a refreshment at the hut kiosk.'],
  ['👟', 'Equipment', 'Buy new hiking boots with crystals – they appear on your path.'],
  ['📅', 'Hiking days', 'How many days in a row you learn (in your profile). One missed day does not break it.'],
  ['🏅', 'Hiking badge', 'At the end of each stage you receive its badge.'],
];

export default function Rules() {
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('How it works')}</Text>
      <Card style={{ gap: 12, padding: 14 }}>
        {ROWS.map(([icon, title, text]) => (
          <View key={title} style={s.row}>
            <Text style={s.icon}>{icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>{tr(title)}</Text>
              <Text style={s.text}>{tr(text)}</Text>
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: { fontSize: 26, width: 34, textAlign: 'center' },
  title: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  text: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, lineHeight: 20 },
});
