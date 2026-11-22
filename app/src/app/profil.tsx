import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { EtappeIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label, type IconName } from '@/components/ui';
import { LEMMA_CONTEXT, LESSONS, LEVELS, isCamp } from '@/content';
import { tr } from '@/lib/i18n';
import { goBack, go } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { KIOSK } from '@/lib/rewards';
import { addDays, today } from '@/lib/srs';
import { C, F, monthYear } from '@/theme';

const dayOfWeek = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).getDay(); };

/** Profil: jednostavne brojke, Wandertage, Mein Rucksack (kiosk) i Wanderabzeichen (etape). */
export default function ProfileScreen() {
  const p = useProgress();
  const { width } = useWindowDimensions();
  const profile = p.profile;
  const t = today();
  const words = Object.keys(p.lemmas).filter((k) => LEMMA_CONTEXT[k]).length;
  const flags = Object.values(p.stars).reduce((a, b) => a + b, 0);
  const done = new Set(p.completed);
  const stagesDone = LEVELS.filter((lv) => lv.lessons.every((id) => done.has(id)));
  // kalendar: zadnjih 5 sedmica, sedmica počinje ponedjeljkom
  const startCal = addDays(t, -((dayOfWeek(t) + 6) % 7) - 28);
  const cal = Array.from({ length: 35 }, (_, i) => addDays(startCal, i));
  const learned = new Set([...p.days, ...p.shieldDays]);
  const pack = KIOSK.filter((k) => p.rucksack[k.id]);
  const narrow = width < 380;

  if (!profile) return null;
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back to the path')} icon="map" onPress={goBack} />}>
      <View style={s.head}>
        <LinearGradient colors={[profile.color, '#0F2236']} start={{ x: 0, y: 0 }} end={{ x: 1.2, y: 1.2 }} style={StyleSheet.absoluteFill} />
        <Avatar icon={profile.avatar} color={profile.color} size={64} ring="#fff" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.name} numberOfLines={1}>{profile.name}</Text>
          <Text style={s.since}>{tr('Climbing since {d}', { d: monthYear(profile.createdAt) })}</Text>
        </View>
        <Pressable onPress={() => go('/profili')} accessibilityRole="button" accessibilityLabel={tr('Edit or switch profile')} hitSlop={8} style={s.editBtn}>
          <Ionicons name="create-outline" size={20} color="#fff" />
        </Pressable>
      </View>

      {/* uski telefon: 2 kolone (inače 3), da se oznake ne lome usred riječi */}
      <View style={s.stats}>
        <Stat narrow={narrow} icon="book" color={C.pri} n={words} label={tr('words learned')} />
        <Stat narrow={narrow} icon="flag" color={C.gold} n={flags} label={tr('flags')} />
        <Stat narrow={narrow} icon="diamond" color="#7B4FC9" n={p.gems} label={tr('crystals')} onPress={() => go('/trgovina')} />
        <Stat narrow={narrow} icon="footsteps" color="#D9631E" n={p.streak} label={tr('hiking days in a row')} />
        <Stat narrow={narrow} icon="checkmark-done" color={C.ok} n={p.completed.filter((id) => !isCamp(id)).length} of={LESSONS.length} label={tr('lessons')} />
        <Stat narrow={narrow} icon="ribbon" color={C.goldDark} n={stagesDone.length} of={LEVELS.length} label={tr('stages')} />
      </View>

      {/* Wandertage */}
      <Card style={{ gap: 8, padding: 12 }}>
        <Label>{tr('Hiking days')}</Label>
        <View style={s.calHead}>{tr('M T W T F S S').split(' ').map((d, i) => <Text key={i} style={s.calDay}>{d}</Text>)}</View>
        <View style={s.cal}>
          {cal.map((d) => {
            const on = learned.has(d);
            return (
              <View key={d} style={[s.calCell, on && s.calOn, d > t && { opacity: 0.35 }, d === t && s.calToday]}>
                {on ? <Ionicons name="footsteps" size={12} color="#fff" /> : <Text style={s.calNum}>{Number(d.slice(8))}</Text>}
              </View>
            );
          })}
        </View>
        <Text style={s.note}>{tr('One missed day does not break your hiking days.')}</Text>
      </Card>

      {/* Mein Rucksack: šta je učenik sebi priuštio u Hüttenkiosku */}
      <Card style={{ gap: 8, padding: 12 }}>
        <Label>{tr('My rucksack')}</Label>
        {pack.length ? (
          <View style={s.pack}>
            {pack.map((k) => (
              <View key={k.id} style={s.packItem}>
                <Text style={s.packEmoji}>{k.emoji}</Text>
                <Text style={s.packN}>×{p.rucksack[k.id]}</Text>
              </View>
            ))}
          </View>
        ) : <Text style={s.note}>{tr('Still empty – treat yourself to something at the hut kiosk at the next rest stop.')}</Text>}
      </Card>

      {/* Wanderabzeichen: jedna značka po etapi */}
      <Card style={{ gap: 8, padding: 12 }}>
        <Label>{tr('Hiking badges')} · {stagesDone.length} / {LEVELS.length}</Label>
        <View style={s.badges}>
          {LEVELS.map((lv) => {
            const got = stagesDone.includes(lv);
            return (
              <View key={lv.n} style={s.badge} accessibilityLabel={`${tr('Level {n}', { n: lv.n })} · ${lv.name}${got ? '' : `, ${tr('not yet')}`}`}>
                <EtappeIcon n={lv.n} size={40} locked={!got} />
                <Text style={[s.badgeName, !got && { color: C.inkSoft }]} numberOfLines={1}>{lv.name}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={s.links}>
        <Btn small kind="secondary" icon="list" title={tr('My words')} onPress={() => go('/napredak')} style={{ flex: 1 }} />
        <Btn small kind="secondary" icon="bag-handle" title={tr('Shop')} onPress={() => go('/trgovina')} style={{ flex: 1 }} />
      </View>
      <Btn small kind="secondary" icon="bookmark" title={`${tr('Saved verses')} (${p.saved.length})`} onPress={() => go('/gespeichert')} />
      <View style={s.links}>
        <Btn small kind="quiet" icon="help-circle" title={tr('How it works')} onPress={() => go('/regeln')} style={{ flex: 1 }} />
        <Btn small kind="quiet" icon="settings" title={tr('Settings')} onPress={() => go('/postavke')} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

function Stat({ icon, color, n, of, label, onPress, narrow }: { icon: IconName; color: string; n: number; of?: number; label: string; onPress?: () => void; narrow: boolean }) {
  const box = [s.stat, narrow && { flexBasis: '45%' as const }];
  const body = (
    <>
      <View style={s.statTop}>
        <Ionicons name={icon} size={16} color={color} />
        {/* uzak ekran ili veliki font: broj i oznaka se smanje umjesto da se riječ prelomi */}
        <Text style={[s.statN, { color, flexShrink: 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{n}{of ? <Text style={s.statOf}>/{of}</Text> : null}</Text>
      </View>
      <Text style={s.statL} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{label}</Text>
    </>
  );
  return onPress
    ? <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [box, pressed && { opacity: 0.8 }]}>{body}</Pressable>
    : <View style={box}>{body}</View>;
}

const s = StyleSheet.create({
  head: { borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden', borderCurve: 'continuous' },
  name: { fontFamily: F.bold, fontSize: 22, color: '#fff' },
  since: { fontFamily: F.text, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { flexGrow: 1, flexBasis: '30%', backgroundColor: C.card, borderRadius: 16, padding: 10, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, gap: 2 },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statN: { fontFamily: F.bold, fontSize: 20 },
  statOf: { fontFamily: F.medium, fontSize: 12, color: C.inkSoft },
  statL: { fontFamily: F.text, fontSize: 12, color: C.inkSoft },
  calHead: { flexDirection: 'row' },
  calDay: { flex: 1, textAlign: 'center', fontFamily: F.bold, fontSize: 11, color: C.inkSoft },
  cal: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 },
  calCell: { width: `${100 / 7}%`, aspectRatio: 1, maxHeight: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.card, backgroundColor: C.bg },
  calOn: { backgroundColor: '#E8752E' },
  calToday: { borderColor: C.pri },
  calNum: { fontFamily: F.medium, fontSize: 11, color: C.inkSoft },
  note: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  pack: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  packItem: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF7EA', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  packEmoji: { fontSize: 22 },
  packN: { fontFamily: F.bold, fontSize: 14, color: C.ink },
  badges: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 },
  badge: { width: '20%', alignItems: 'center', gap: 2 },
  badgeName: { fontFamily: F.medium, fontSize: 10, color: C.ink, textAlign: 'center' },
  links: { flexDirection: 'row', gap: 10 },
});
