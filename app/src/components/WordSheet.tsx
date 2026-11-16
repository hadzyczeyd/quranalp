/**
 * Kartica riječi (kao LingQ): tap na bilo koju riječ ajeta koja je na listi pokaže odmah
 * značenje, korijen, vrstu riječi, koliko se puta javlja i druge ajete s tom riječi.
 * Riječi koje još nisu naučene se ne kriju — korisnik može učiti i unaprijed.
 */
import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LEMMAS, LEMMA_CONTEXT, levelOfLesson, refLabel, type Example } from '@/content';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

import { ArabicText } from './ArabicText';
import { Btn } from './ui';

/** Rečenica primjera s podebljanim značenjem riječi. */
function Sentence({ e }: { e: Example }) {
  const ctx = e.ctx ?? ''; const target = e.target ?? '';
  const i = target ? ctx.indexOf(target) : -1;
  if (i < 0) return <Text style={s.ex}>{ctx}</Text>;
  return <Text style={s.ex}>{ctx.slice(0, i)}<Text style={s.exBold}>{target}</Text>{ctx.slice(i + target.length)}</Text>;
}

export function WordSheet({ form, ar, currentRef, onClose, onPlay, color }: {
  /** ključ oblika ("F0012"); null = zatvoreno */
  form: string | null; ar?: string; currentRef?: string; onClose: () => void; onPlay?: () => void; color: string;
}) {
  const p = useProgress();
  const info = form ? LEMMAS[form] : undefined;
  const ctx = form ? LEMMA_CONTEXT[form] : undefined;
  if (!form || !info || !ctx) return null;
  const learned = !!p.lemmas[form];
  const stage = levelOfLesson(ctx.lessonId)?.n;
  const others = ctx.examples.filter((e) => e.ref !== currentRef).slice(0, 3);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={tr('Close')} />
      <View style={s.sheet}>
        <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 6 }}>
          <View style={s.head}>
            <ArabicText size={40} style={{ color: C.ink }}>{ar ?? info.ar}</ArabicText>
            {onPlay ? (
              <Pressable onPress={onPlay} hitSlop={8} accessibilityRole="button" accessibilityLabel={tr('Listen to the word')}>
                <Ionicons name="volume-high" size={30} color={color} />
              </Pressable>
            ) : null}
          </View>
          <Text style={[s.meaning, { color }]}>{info.meaning}</Text>
          <View style={s.facts}>
            <Fact label={tr('Root')} value={info.root || tr('none')} arabic={!!info.root} />
            <Fact label={tr('Word type')} value={info.pos} />
            <Fact label={tr('Frequency')} value={tr('{n}× in the Qur’an', { n: info.freq })} />
          </View>
          <View style={[s.status, { backgroundColor: learned ? C.okSoft : C.goldSoft }]}>
            <Ionicons name={learned ? 'checkmark-circle' : 'flag'} size={18} color={learned ? C.ok : C.goldDark} />
            <Text style={[s.statusText, { color: learned ? C.okDark : C.goldDark }]}>
              {learned ? tr('Already learned') : tr('Comes in stage {n}', { n: stage ?? '?' })}
            </Text>
          </View>
          {others.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={s.label}>{tr('More examples')}</Text>
              {others.map((e) => (
                <View key={e.id} style={s.exBox}>
                  <Text style={s.ref}>{refLabel(e)}</Text>
                  <Sentence e={e} />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        <Btn kind="secondary" title={tr('Close')} icon="close" onPress={onClose} />
      </View>
    </Modal>
  );
}

function Fact({ label, value, arabic }: { label: string; value: string; arabic?: boolean }) {
  return (
    <View style={s.fact}>
      <Text style={s.factLabel}>{label}</Text>
      {arabic ? <ArabicText size={20} style={{ color: C.ink, marginVertical: -10 }}>{value}</ArabicText> : <Text style={s.factValue}>{value}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,34,54,0.35)' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '82%', backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 18, paddingBottom: 28, gap: 12, alignSelf: 'center', width: '100%', maxWidth: 620,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  meaning: { fontFamily: F.bold, fontSize: 19, textAlign: 'center', lineHeight: 24 },
  facts: { flexDirection: 'row', gap: 8 },
  fact: { flex: 1, backgroundColor: C.bg, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 6, alignItems: 'center', gap: 4 },
  factLabel: { fontFamily: F.bold, fontSize: 10.5, letterSpacing: 0.6, color: C.inkSoft, textTransform: 'uppercase' },
  factValue: { fontFamily: F.medium, fontSize: 13, color: C.ink, textAlign: 'center' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 10 },
  statusText: { fontFamily: F.bold, fontSize: 14 },
  label: { fontFamily: F.bold, fontSize: 12, letterSpacing: 0.8, color: C.inkSoft, textTransform: 'uppercase' },
  exBox: { backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 3 },
  ref: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft },
  ex: { fontFamily: F.text, fontSize: 15, lineHeight: 20, color: C.ink },
  exBold: { fontFamily: F.bold, color: C.pri },
});
