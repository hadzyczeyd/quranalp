import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Btn, Card, Label } from '@/components/ui';
import { buzz } from '@/lib/feedback';
import { tr, tn } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { GEMS, PERKS } from '@/lib/perks';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

const EARN: [string, string][] = [
  ['Finish a lesson', `+${GEMS.lesson}`],
  ['3 stars in a lesson', `+${GEMS.perfect}`],
  ['Finish a camp', `+${GEMS.camp}`],
  ['Reach your daily goal', `+${GEMS.dailyGoal}`],
  ['Finish a review', `+${GEMS.review}`],
  ['Earn a badge', '+5 … +100'],
];

/** Perkovi za dragulje. Ništa se ne kupuje pravim novcem. */
export default function Shop() {
  const p = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <Screen tint="#EEE6FA" footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <View style={s.head}>
        <Text style={s.h1}>{tr('Shop')}</Text>
        <View style={s.balance}>
          <Ionicons name="diamond" size={20} color="#7B4FC9" />
          <Text style={s.balanceN}>{p.gems}</Text>
        </View>
      </View>
      <Text style={s.lead}>{tr('Gems are earned by learning — never bought. Spend them on perks that help you keep climbing.')}</Text>

      {PERKS.map((perk) => {
        const owned = perk.id === 'shield' ? p.shields : p.boost;
        const full = perk.id === 'shield' && p.shields >= (perk.max ?? 2);
        const afford = p.gems >= perk.cost;
        return (
          <Card key={perk.id} style={s.perk}>
            <View style={[s.perkIcon, { backgroundColor: perk.id === 'shield' ? C.ok : '#2D64A8' }]}>
              <Ionicons name={perk.icon} size={28} color="#fff" />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.perkTitle}>{tr(perk.title)}</Text>
              <Text style={s.perkDesc}>{tr(perk.desc)}</Text>
              <Text style={s.perkOwned}>
                {perk.id === 'shield' ? tr('You have {a} / {b}', { a: owned, b: perk.max ?? 2 }) : owned ? tn(owned, '{n} boosted lesson left', '{n} boosted lessons left') : tr('Not active')}
              </Text>
              <Btn kind={afford && !full ? 'primary' : 'secondary'} icon="diamond" title={full ? tr('Full') : `${perk.cost}`} disabled={!afford || full}
                color={afford && !full ? { main: '#7B4FC9', dark: '#5A3596' } : undefined} style={{ marginTop: 6, alignSelf: 'flex-start', minWidth: 120 }}
                onPress={() => {
                  if (p.buy(perk)) { buzz.ok(); setMsg(tr('{p} added!', { p: tr(perk.title) })); } else setMsg(tr('Not enough gems yet.'));
                }} />
            </View>
          </Card>
        );
      })}
      {msg ? <Text style={s.msg}>{msg}</Text> : null}

      <Card style={{ gap: 8 }}>
        <Label>{tr('How to earn gems')}</Label>
        {EARN.map(([what, n]) => (
          <View key={what} style={s.earnRow}>
            <Text style={s.earnWhat}>{tr(what)}</Text>
            <View style={s.earnN}><Ionicons name="diamond" size={13} color="#7B4FC9" /><Text style={s.earnNText}>{n}</Text></View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontFamily: F.bold, fontSize: 28, color: C.ink },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 2, borderColor: '#DCCDF4' },
  balanceN: { fontFamily: F.bold, fontSize: 20, color: '#7B4FC9' },
  lead: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
  perk: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  perkIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  perkTitle: { fontFamily: F.bold, fontSize: 18, color: C.ink },
  perkDesc: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, lineHeight: 20 },
  perkOwned: { fontFamily: F.medium, fontSize: 13, color: C.pri },
  msg: { fontFamily: F.bold, fontSize: 15, color: '#7B4FC9', textAlign: 'center' },
  earnRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 6 },
  earnWhat: { fontFamily: F.medium, fontSize: 15, color: C.ink },
  earnN: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  earnNText: { fontFamily: F.bold, fontSize: 14, color: '#7B4FC9' },
});
