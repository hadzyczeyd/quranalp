import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { SymbolIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label, ProgressBar, type IconName } from '@/components/ui';
import { LEMMA_CONTEXT, LESSONS, isCamp } from '@/content';
import { tn, tr } from '@/lib/i18n';
import { goBack, go } from '@/lib/nav';
import { BADGES, rankOf } from '@/lib/perks';
import { useProgress } from '@/lib/progress';
import { addDays, today } from '@/lib/srs';
import { C, F, monthYear } from '@/theme';

const WEEKDAY = () => tr('S M T W T F S').split(' ');
const dayOfWeek = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).getDay(); };

export default function ProfileScreen() {
  const p = useProgress();
  const profile = p.profile;
  const rank = rankOf(p.xp);
  const t = today();
  const words = Object.keys(p.lemmas).filter((k) => LEMMA_CONTEXT[k]).length;
  const starsTotal = Object.values(p.stars).reduce((a, b) => a + b, 0);
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const maxXp = Math.max(p.settings.dailyGoal, ...week.map((d) => p.xpByDay[d] ?? 0));
  const weekXp = week.reduce((n, d) => n + (p.xpByDay[d] ?? 0), 0);
  // kalendar: zadnjih 5 sedmica, sedmica počinje ponedjeljkom
  const startCal = addDays(t, -((dayOfWeek(t) + 6) % 7) - 28);
  const cal = Array.from({ length: 35 }, (_, i) => addDays(startCal, i));
  const learned = new Set(p.days);
  const shielded = new Set(p.shieldDays);
  const earned = BADGES.filter((b) => p.badges[b.id]).length;

  if (!profile) return null;
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back to the path')} icon="map" onPress={goBack} />}>
      {/* zaglavlje profila */}
      <View style={s.head}>
        <LinearGradient colors={[profile.color, '#0F2236']} start={{ x: 0, y: 0 }} end={{ x: 1.2, y: 1.2 }} style={StyleSheet.absoluteFill} />
        <View style={s.headRow}>
          <Avatar icon={profile.avatar} color={profile.color} size={78} ring="#fff" />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.name} numberOfLines={1}>{profile.name}</Text>
            <Text style={s.since}>{tr('Climbing since {d}', { d: monthYear(profile.createdAt) })}</Text>
            <View style={s.rankPill}>
              <Ionicons name={rank.icon} size={14} color="#fff" />
              <Text style={s.rankText}>{tr('Rank {n}', { n: rank.n })} · {tr(rank.name)}</Text>
            </View>
          </View>
          <Pressable onPress={() => go('/profili')} accessibilityRole="button" accessibilityLabel={tr('Edit or switch profile')} hitSlop={8} style={s.editBtn}>
            <Ionicons name="create-outline" size={20} color="#fff" />
          </Pressable>
        </View>
        <ProgressBar value={rank.progress} color="#fff" track="rgba(255,255,255,0.25)" height={12} />
        <Text style={s.rankNext}>
          {rank.next ? tr('{n} XP to {r}', { n: rank.next.xp - p.xp, r: tr(rank.next.name) }) : tr('Highest rank reached — masha’Allah!')}
        </Text>
      </View>

      {/* brojke */}
      <View style={s.stats}>
        <Stat icon="book" color={C.pri} n={words} label={tr('words learned')} />
        <Stat icon="checkmark-done" color={C.ok} n={p.completed.filter((id) => !isCamp(id)).length} of={LESSONS.length} label={tr('lessons')} />
        <Stat icon="footsteps" color="#D9631E" n={p.streak} label={tr('day streak')} />
        <Stat icon="trending-up" color="#2D64A8" n={p.xp} label={tr('total XP')} />
        <Stat icon="diamond" color="#7B4FC9" n={p.gems} label={tr('gems')} onPress={() => go('/trgovina')} />
        <Stat icon="star" color={C.gold} n={starsTotal} label={tr('stars')} />
      </View>

      {/* sedmica */}
      <Card style={{ gap: 12 }}>
        <View style={s.cardHead}>
          <Label>{tr('This week')}</Label>
          <Text style={s.cardMeta}>{tr('{n} XP · goal {g}/day', { n: weekXp, g: p.settings.dailyGoal })}</Text>
        </View>
        <View style={s.chart}>
          <View style={[s.goalLine, { bottom: (p.settings.dailyGoal / maxXp) * 110 + 22 }]} />
          {week.map((d) => {
            const v = p.xpByDay[d] ?? 0;
            const hit = v >= p.settings.dailyGoal;
            return (
              <View key={d} style={s.barCol}>
                <Text style={s.barVal}>{v || ''}</Text>
                <View style={[s.bar, { height: Math.max(4, (v / maxXp) * 110), backgroundColor: v ? (hit ? C.ok : '#2D64A8') : C.line }]} />
                <Text style={[s.barDay, d === t && { color: C.ink, fontFamily: F.bold }]}>{WEEKDAY()[dayOfWeek(d)]}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* kalendar niza */}
      <Card style={{ gap: 10 }}>
        <View style={s.cardHead}>
          <Label>{tr('Streak calendar')}</Label>
          <Text style={s.cardMeta}>{p.shields ? tn(p.shields, '{n} shield ready', '{n} shields ready') : tr('No shields')}</Text>
        </View>
        <View style={s.calHead}>{tr('M T W T F S S').split(' ').map((d, i) => <Text key={i} style={s.calDay}>{d}</Text>)}</View>
        <View style={s.cal}>
          {cal.map((d) => {
            const future = d > t;
            const on = learned.has(d);
            const sh = shielded.has(d);
            return (
              <View key={d} style={[s.calCell, on && s.calOn, sh && s.calShield, future && { opacity: 0.35 }, d === t && s.calToday]}>
                {on ? <Ionicons name="footsteps" size={13} color="#fff" /> : sh ? <Ionicons name="umbrella" size={13} color="#fff" /> : <Text style={s.calNum}>{Number(d.slice(8))}</Text>}
              </View>
            );
          })}
        </View>
        <Text style={s.calNote}>{tr('One missed day never breaks your streak. Shields protect more.')}</Text>
      </Card>

      {/* značke */}
      <Card style={{ gap: 12 }}>
        <View style={s.cardHead}>
          <Label>{tr('Badges')}</Label>
          <Text style={s.cardMeta}>{earned} / {BADGES.length}</Text>
        </View>
        <View style={s.badges}>
          {BADGES.map((b) => {
            const got = !!p.badges[b.id];
            return (
              <View key={b.id} style={s.badge} accessibilityLabel={`${tr(b.title)}: ${tr(b.desc, b.vars)}, ${got ? tr('earned') : tr('not yet')}`}>
                <View style={[s.badgeIcon, { backgroundColor: got ? C.gold : C.locked, borderColor: got ? C.goldDark : C.lockedDark }]}>
                  {got && b.symbol ? <SymbolIcon symbol={b.symbol} size={28} bg={C.gold} />
                    : <Ionicons name={got ? b.icon : 'lock-closed'} size={22} color={got ? '#fff' : C.lockedDark} />}
                </View>
                <Text style={[s.badgeTitle, !got && { color: C.inkSoft }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{tr(b.title)}</Text>
                <Text style={s.badgeDesc} numberOfLines={2}>{tr(b.desc, b.vars)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={s.links}>
        <Btn kind="secondary" icon="list" title={tr('My words')} onPress={() => go('/napredak')} style={{ flex: 1 }} />
        <Btn kind="secondary" icon="bag-handle" title={tr('Shop')} onPress={() => go('/trgovina')} style={{ flex: 1 }} />
      </View>
      <Btn kind="secondary" icon="bookmark" title={`📌 ${tr('Saved verses')} (${p.saved.length})`} onPress={() => go('/gespeichert')} />
      <Btn kind="quiet" icon="settings" title={tr('Settings')} onPress={() => go('/postavke')} />
    </Screen>
  );
}

function Stat({ icon, color, n, of, label, onPress }: { icon: IconName; color: string; n: number; of?: number; label: string; onPress?: () => void }) {
  const body = (
    <>
      <View style={[s.statIcon, { backgroundColor: `${color}1F` }]}><Ionicons name={icon} size={18} color={color} /></View>
      <Text style={[s.statN, { color }]}>{n}{of ? <Text style={s.statOf}> / {of}</Text> : null}</Text>
      <Text style={s.statL}>{label}</Text>
    </>
  );
  return onPress
    ? <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.stat, pressed && { opacity: 0.8 }]}>{body}</Pressable>
    : <View style={s.stat}>{body}</View>;
}

const s = StyleSheet.create({
  head: { borderRadius: 26, padding: 18, gap: 10, overflow: 'hidden', boxShadow: '0 6px 18px rgba(15, 34, 54, 0.25)', borderCurve: 'continuous' },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontFamily: F.bold, fontSize: 24, color: '#fff' },
  since: { fontFamily: F.text, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  rankPill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginTop: 4 },
  rankText: { fontFamily: F.bold, fontSize: 13, color: '#fff' },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  rankNext: { fontFamily: F.medium, fontSize: 13, color: 'rgba(255,255,255,0.9)' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexGrow: 1, flexBasis: '30%', backgroundColor: C.card, borderRadius: 18, padding: 12, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, gap: 4 },
  statIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statN: { fontFamily: F.bold, fontSize: 22 },
  statOf: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft },
  statL: { fontFamily: F.text, fontSize: 12, color: C.inkSoft },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardMeta: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, paddingHorizontal: 4 },
  goalLine: { position: 'absolute', left: 0, right: 0, height: 0, borderTopWidth: 2, borderColor: C.ok, borderStyle: 'dashed', opacity: 0.6 },
  barCol: { alignItems: 'center', gap: 4, flex: 1 },
  bar: { width: 22, borderRadius: 8 },
  barVal: { fontFamily: F.bold, fontSize: 11, color: C.inkSoft },
  barDay: { fontFamily: F.medium, fontSize: 12, color: C.inkSoft },
  calHead: { flexDirection: 'row' },
  calDay: { flex: 1, textAlign: 'center', fontFamily: F.bold, fontSize: 11, color: C.inkSoft },
  cal: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  calCell: { width: `${100 / 7}%`, aspectRatio: 1, maxHeight: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.card, backgroundColor: C.bg },
  calOn: { backgroundColor: '#E8752E' },
  calShield: { backgroundColor: C.ok },
  calToday: { borderColor: C.pri },
  calNum: { fontFamily: F.medium, fontSize: 11, color: C.inkSoft },
  calNote: { fontFamily: F.text, fontSize: 12, color: C.inkSoft, textAlign: 'center' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  badge: { width: '33.33%', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  badgeIcon: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 5 },
  badgeTitle: { fontFamily: F.bold, fontSize: 12, color: C.ink, textAlign: 'center' },
  badgeDesc: { fontFamily: F.text, fontSize: 10.5, color: C.inkSoft, textAlign: 'center', lineHeight: 14 },
  links: { flexDirection: 'row', gap: 10 },
});
