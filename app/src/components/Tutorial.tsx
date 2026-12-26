import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LESSONS, LEVELS, focusWord, refLabel } from '@/content';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { BOOTS, KIOSK } from '@/lib/rewards';
import { C, F } from '@/theme';

import { ArabicText } from './ArabicText';
import { BootIcon, EtappeIcon } from './EtappeIcon';
import { ArabicLine, Translation } from './Fragment';
import { EtappeBackdrop } from './Scenery';
import { Btn, Card } from './ui';
import { stopSound, useSound } from './usePlayer';

/**
 * Vodič kroz aplikaciju: šest kratkih koraka pri prvom pokretanju (poslije dobrodošlice i profila),
 * kasnije iz „So funktioniert's“. U drugom koraku se riječ zaista dodirne.
 */
export function Tutorial({ first, onDone }: { /** prvo pokretanje: na kraju počinje put */ first?: boolean; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [tapped, setTapped] = useState(false);
  const { width } = useWindowDimensions();
  const steps: { title: string; text: string; art: ReactNode }[] = [
    { title: tr('Your hike through the Qur’an'), art: <StageArt width={Math.min(width - 40, 520)} />,
      text: tr('{n} words, {s} stages, from the valley to the summit. Every word is one step on the path.', { n: LESSONS.length.toLocaleString('de'), s: LEVELS.length }) },
    { title: tr('Tap the word'), art: <TryWord onTap={() => setTapped(true)} />,
      text: tapped ? tr('That’s it! You hear the word and see what it means in this verse.') : tr('Try it: tap the marked word.') },
    { title: tr('Practise and repeat'), art: (
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <Row icon="barbell" text={tr('Short exercises after each word')} />
        <Row icon="flag" text={tr('A rest stop after every 10 words')} />
        <Row icon="refresh" text={tr('Words come back so that they stay')} />
      </View>), text: tr('Words you get wrong come back more often. Nothing is lost if you take a break.') },
    { title: tr('Collect crystals'), art: (
      <View style={{ alignItems: 'center', gap: 20 }}>
        <View style={s.row}>{[34, 48, 34].map((z, k) => <Ionicons key={k} name="diamond" size={z} color="#7B4FC9" />)}</View>
        <View style={s.row}>{['apfel', 'tee', 'pizza'].map((id) => <Text key={id} style={{ fontSize: 34 }} maxFontSizeMultiplier={1}>{KIOSK.find((k) => k.id === id)?.emoji}</Text>)}</View>
        <View style={s.row}>{BOOTS.filter((b) => b.prize).map((b) => <BootIcon key={b.id} size={48} color={b.id} />)}</View>
      </View>), text: tr('Each lesson brings 1–3 crystals. At a rest stop you spend them at the Halal kiosk, and on the way you win new hiking boots.') },
    { title: tr('Learn verses by heart'), art: (
      <Card style={{ alignSelf: 'stretch', alignItems: 'center', gap: 10 }}>
        <Text style={{ fontSize: 40 }} maxFontSizeMultiplier={1}>📌</Text>
        <ArabicText size={26}>{LESSONS[0].examples[0].words.map((x) => x.ar).join(' ')}</ArabicText>
      </Card>), text: tr('Tap 📌 next to a verse. At the rest stops you learn it by heart, and you can share the list as a PDF.') },
    { title: tr('Where to find what'), art: (
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <Row icon="person-circle" text={tr('Profile: your words, saved verses, hiking boots')} />
        <Row icon="information" text={tr('i: how everything works, and this guide')} />
        <Row icon="settings" text={tr('Settings: text size and word recordings')} />
      </View>), text: tr('Your progress stays on your phone. Bismillah!') },
  ];
  const last = i === steps.length - 1;
  const move = (n: number) => { buzz.tap(); stopSound(); setI(n); };
  const finish = () => { stopSound(); onDone(); };
  const st = steps[i];
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <View style={[s.inner, s.head]}>
        <EtappeIcon n={1} size={30} ring />
        <Text style={s.count} maxFontSizeMultiplier={MAX_FONT_MULT}>{i + 1} / {steps.length}</Text>
        <View style={{ flex: 1 }} />
        {!last ? <Pressable onPress={finish} accessibilityRole="button" hitSlop={12}><Text style={s.skip} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Skip')}</Text></Pressable> : null}
      </View>
      <ScrollView key={i} contentContainerStyle={s.scroll}>
        <View style={[s.inner, { gap: 20, alignItems: 'center' }]}>
          <View style={s.art}>{st.art}</View>
          <Text style={s.h1} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_MULT}>{st.title}</Text>
          <Text style={s.text} maxFontSizeMultiplier={MAX_FONT_MULT}>{st.text}</Text>
        </View>
      </ScrollView>
      <View style={[s.inner, s.foot]}>
        <View style={s.dots}>{steps.map((_, k) => <View key={k} style={[s.dot, k === i && s.dotOn]} />)}</View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {i > 0 ? <Btn kind="secondary" small title={tr('Back')} onPress={() => move(i - 1)} style={{ flexBasis: '38%' }} /> : null}
          {!last ? <Btn small icon="arrow-forward" title={tr('Continue')} onPress={() => move(i + 1)} style={{ flex: 1 }} />
            : <Btn small icon="play" title={first ? tr('Let’s go') : tr('Done')} onPress={finish} style={{ flex: 1 }} />}
        </View>
      </View>
    </SafeAreaView>
  );
}

/** Dolina prve etape i put znakova do vrha. */
function StageArt({ width }: { width: number }) {
  return (
    <View style={{ width, height: 200, borderRadius: 20, overflow: 'hidden', justifyContent: 'center', backgroundColor: C.priSoft }}>
      <View style={StyleSheet.absoluteFill}><EtappeBackdrop n={1} width={width} height={200} opacity={1} /></View>
      <View style={[s.row, { gap: 10, alignItems: 'flex-end' }]}>
        {[1, 6, 11, 16, 21].map((n, k) => <View key={n} style={{ marginBottom: k * 16 }}><EtappeIcon n={n} size={46} ring /></View>)}
      </View>
    </View>
  );
}

/** Pravi primjer iz prve lekcije: riječ se dodirne, čuje se i otkrije značenje. */
function TryWord({ onTap }: { onTap: () => void }) {
  const e = LESSONS[0].examples[0];
  const target = focusWord(e);
  const sound = useSound();
  const [open, setOpen] = useState(false);
  return (
    <Card style={{ alignSelf: 'stretch', gap: 8 }}>
      <Text style={s.ref}>{refLabel(e)}</Text>
      <ArabicLine words={e.words} scale={1.15} marks={{ [target.loc]: open ? 'active' : 'focus' }} glosses={new Set(open ? [target.loc] : [])}
        onPress={(w) => { buzz.tap(); sound.word(w.loc); if (w.loc === target.loc) { setOpen(true); onTap(); } }} />
      <Translation fragment={e} hideTarget={!open} />
    </Card>
  );
}

function Row({ icon, text }: { icon: 'barbell' | 'flag' | 'refresh' | 'person-circle' | 'information' | 'settings'; text: string }) {
  return (
    <View style={s.line}>
      <View style={s.lineIcon}><Ionicons name={icon} size={20} color="#fff" /></View>
      <Text style={s.lineText} maxFontSizeMultiplier={MAX_FONT_MULT}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, minHeight: 48 },
  count: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
  skip: { fontFamily: F.bold, fontSize: 15, color: C.pri },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: 12 },
  art: { minHeight: 200, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 26, lineHeight: 32, color: C.ink, textAlign: 'center' },
  text: { fontFamily: F.text, fontSize: 17, lineHeight: 25, color: C.inkSoft, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  foot: { gap: 14, paddingTop: 8, paddingBottom: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.lineDark },
  dotOn: { width: 24, backgroundColor: C.pri },
  ref: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 16, borderWidth: 2, borderColor: C.line, padding: 12 },
  lineIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.pri, alignItems: 'center', justifyContent: 'center' },
  lineText: { flex: 1, fontFamily: F.medium, fontSize: 15, lineHeight: 21, color: C.ink },
});
