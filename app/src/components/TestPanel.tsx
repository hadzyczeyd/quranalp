import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LEVELS } from '@/content';
import { goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

import { Btn, Card, Label } from './ui';

/**
 * TESTMODUS (samo za autoricu; otvara se sa 7 dodira na „Version“ u Einstellungen):
 * skok na bilo koju etapu — prije Rastplatza, kraja etape ili Gipfela — bez učenja svih riječi.
 * Tekstovi su namjerno samo njemački (nije dio aplikacije za korisnike). Prije objave na Play Storeu ukloniti.
 */
export function TestPanel() {
  const p = useProgress();
  const [n, setN] = useState(() => LEVELS.find((lv) => lv.lessons.includes(p.nextLesson ?? ''))?.n ?? 1);
  const lv = LEVELS[n - 1];
  const jump = (target: string | undefined) => { if (target) { p.testJump(target); goReplace('/'); } };
  const sections = lv.sections;
  const lastSection = sections[sections.length - 1];
  return (
    <Card style={{ gap: 10, borderColor: C.gold }}>
      <Label>Testmodus</Label>
      <Text style={s.text}>Springe direkt zu einer Etappe. Alles davor gilt als gelernt (3 Fähnchen). Danach zurück zum Pfad.</Text>
      <View style={s.stepper}>
        <Pressable onPress={() => setN((x) => Math.max(1, x - 1))} style={s.pm} accessibilityRole="button" accessibilityLabel="Etappe zurück"><Text style={s.pmT}>−</Text></Pressable>
        <Text style={s.n}>Etappe {n}</Text>
        <Pressable onPress={() => setN((x) => Math.min(LEVELS.length, x + 1))} style={s.pm} accessibilityRole="button" accessibilityLabel="Etappe vor"><Text style={s.pmT}>+</Text></Pressable>
      </View>
      <Btn kind="secondary" small title="Vor Beginn der Etappe" onPress={() => jump(lv.lessons[0])} />
      <Btn kind="secondary" small title="Letztes Wort vor dem 1. Rastplatz" onPress={() => jump(sections[0]?.[sections[0].length - 1])} />
      <Btn kind="secondary" small title="Letztes Wort der Etappe" onPress={() => jump(lastSection?.[lastSection.length - 1])} />
      <Btn kind="secondary" small title={n === LEVELS.length ? 'Gipfel-Rastplatz (Etappenende)' : 'Rastplatz am Etappenende'} onPress={() => jump(`camp-${n}-${sections.length}`)} />
      <Btn kind="secondary" small title="+50 Bergkristalle" onPress={() => p.testGems(50)} />
    </Card>
  );
}

const s = StyleSheet.create({
  text: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, lineHeight: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  pm: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.priSoft, alignItems: 'center', justifyContent: 'center' },
  pmT: { fontFamily: F.bold, fontSize: 24, color: C.pri },
  n: { fontFamily: F.bold, fontSize: 18, color: C.ink, minWidth: 100, textAlign: 'center' },
});
