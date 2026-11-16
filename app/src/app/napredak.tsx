import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { ArabicText } from '@/components/ArabicText';
import { EtappeIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card, Label, ProgressBar, type IconName } from '@/components/ui';
import { LEMMAS, LEMMA_CONTEXT, LESSONS, LEVELS, isCamp, levelLemmas } from '@/content';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { LEVEL_LABEL, levelOf, type Level } from '@/lib/srs';
import { C, F, levelColor, scaleOf } from '@/theme';

const ORDER: Level[] = ['repeat', 'learning', 'known'];

export default function Progress() {
  const p = useProgress();
  const scale = scaleOf(p.settings.fontScale);
  const entries = Object.entries(p.lemmas).filter(([k]) => LEMMA_CONTEXT[k]);
  const by = (lv: Level) => entries.filter(([, v]) => levelOf(v) === lv);
  const recognized = entries.filter(([, v]) => v.recognize.ok > 0).length;
  const started = LEVELS.filter((lv) => lv.lessons.some((id) => p.completed.includes(id)));

  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('My words')}</Text>
      <View style={s.stats}>
        <Stat icon="checkmark-done" color={C.pri} n={p.completed.filter((id) => !isCamp(id)).length} of={LESSONS.length} label={tr('lessons')} />
        <Stat icon="book" color={C.pri} n={entries.length} label={tr('words')} />
        <Stat icon="eye" color={C.gold} n={recognized} label={tr('recognized in a new verse')} />
        <Stat icon="footsteps" color="#D9631E" n={p.streak} label={tr('day streak')} />
        <Stat icon="trending-up" color="#2D64A8" n={p.xp} label={tr('total XP')} />
        <Stat icon="flag" color={C.gold} n={Object.values(p.stars).reduce((a, b) => a + b, 0)} label={tr('stars')} />
      </View>

      {started.length > 0 && (
        <Card style={{ gap: 12 }}>
          <Label>{tr('Levels')}</Label>
          {started.map((lv) => {
            const ls = levelLemmas(lv); const got = ls.filter((k) => p.lemmas[k]).length;
            return (
              <View key={lv.n} style={s.lvRow}>
                <EtappeIcon n={lv.n} size={36} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={s.lvName}>{tr('Level {n}', { n: lv.n })} · {lv.name} <Text style={s.lvCount}>{got}/{ls.length}</Text></Text>
                  <ProgressBar value={ls.length ? got / ls.length : 0} color={levelColor(lv.n).main} height={12} />
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {entries.length === 0 && <Body>{tr('Finish your first lesson and your words will appear here.')}</Body>}
      {ORDER.map((lv) => by(lv).length > 0 && (
        <Card key={lv} style={{ gap: 4 }}>
          <Label>{tr(LEVEL_LABEL[lv])} · {by(lv).length}</Label>
          {by(lv).map(([k]) => {
            const ctx = LEMMA_CONTEXT[k];
            return (
              <View key={k} style={s.row}>
                <ArabicText size={28 * scale} center={false}>{LEMMAS[k]?.ar ?? ctx.word.ar}</ArabicText>
                <Text style={[s.bs, { fontSize: 16 * scale }]}>{LEMMAS[k]?.short || ctx.word.gloss || '—'}</Text>
              </View>
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}

function Stat({ icon, color, n, of, label }: { icon: IconName; color: string; n: number; of?: number; label: string }) {
  return (
    <View style={s.stat}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[s.statN, { color }]}>{n}{of ? <Text style={s.statOf}> / {of}</Text> : null}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, gap: 2 },
  statN: { fontFamily: F.bold, fontSize: 26 },
  statOf: { fontFamily: F.medium, fontSize: 16, color: C.inkSoft },
  statL: { fontFamily: F.text, fontSize: 14, color: C.inkSoft },
  lvRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lvName: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  lvCount: { fontFamily: F.medium, color: C.inkSoft },
  row: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  bs: { fontFamily: F.medium, color: C.ink, flexShrink: 1 },
});
