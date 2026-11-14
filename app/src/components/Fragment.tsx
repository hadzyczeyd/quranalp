import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Fragment, Word } from '@/content';
import { tr } from '@/lib/i18n';
import { C, F } from '@/theme';

import { ArabicText } from './ArabicText';

export type WordMark = 'active' | 'focus' | 'correct' | 'wrong' | 'known' | 'playing';

/**
 * Arabic verse, word by word. A word is always one unit (never split) and is tapped as a whole.
 * Right-to-left: row-reverse + wrap. `glosses` shows the German meaning under those words (only the target word has one);
 * `blank` hides one word (fill-in-the-blank exercise).
 */
export function ArabicLine({ words, marks = {}, onPress, scale = 1, blank, blankFill, glosses }: {
  words: Word[]; marks?: Record<string, WordMark | undefined>; onPress?: (w: Word) => void; scale?: number;
  blank?: string; blankFill?: { ar: string; ok: boolean } | null; glosses?: Set<string>;
}) {
  const size = 36 * scale;
  return (
    <View style={s.arRow}>
      {words.map((w) => {
        const m = marks[w.loc];
        if (w.loc === blank) {
          return (
            <View key={w.loc} style={[s.word, s.blank, blankFill && (blankFill.ok ? s.correct : s.wrong)]}>
              {blankFill
                ? <ArabicText size={size}>{blankFill.ar}</ArabicText>
                : <Text style={[s.q, { fontSize: size * 0.7, lineHeight: size * 2.15 }]}>?</Text>}
            </View>
          );
        }
        return (
          <Pressable
            key={w.loc}
            onPress={onPress ? () => onPress(w) : undefined}
            disabled={!onPress}
            accessibilityRole={onPress ? 'button' : 'text'}
            accessibilityLabel={w.ar}
            style={({ pressed }) => [s.word, m && s[m], pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] }]}>
            <ArabicText size={size}>{w.ar}</ArabicText>
            {/* njemački paket ima značenje samo za ciljnu riječ; ostale riječi se samo čuju */}
            {glosses?.has(w.loc) && w.gloss ? (
              <Text style={[s.gloss, { fontSize: 13 * scale, maxWidth: Math.max(90, size * 3.2) }]}>{w.gloss}</Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Rečenica primjera s istaknutim značenjem ciljne riječi (`hideTarget`: ne otkrivati ga još). */
function Context({ ctx, target, size, hideTarget }: { ctx: string; target?: string; size: number; hideTarget?: boolean }) {
  const i = target ? ctx.indexOf(target) : -1;
  const style = [s.en, { fontSize: size, lineHeight: size * 1.5 }];
  if (i < 0 || !target) return <Text style={style}>{ctx}</Text>;
  return (
    <Text style={style}>
      {ctx.slice(0, i)}
      <Text style={hideTarget ? s.hidden : s.target}>{hideTarget ? '•'.repeat(Math.min(8, target.length)) : target}</Text>
      {ctx.slice(i + target.length)}
    </Text>
  );
}

/**
 * Prijevod primjera: rečenica primjera (cilj podebljan), ispod cijeli ajet (Rowwad, QuranEnc.com, bez izmjena teksta).
 * Za 36 primjera rečenica je radni prijevod „nach Rowwad formuliert“ — to se napiše, a pravi Rowwad tekst je uvijek ispod.
 */
export function Translation({ fragment, scale = 1, hideTarget }: { fragment: Fragment; scale?: number; hideTarget?: boolean }) {
  const sameAsVerse = !!fragment.ctx && fragment.ctx.trim() === fragment.verse.trim();
  return (
    <View style={{ gap: 6 }}>
      {fragment.ctx ? <Context ctx={fragment.ctx} target={fragment.target} size={18 * scale} hideTarget={hideTarget} /> : null}
      {fragment.arbeits ? <Text style={s.note}>{tr('Working translation based on Rowwad')}</Text> : null}
      {!sameAsVerse && fragment.verse ? (
        <View style={s.verseBox}>
          <Text style={s.verseLabel}>{tr('Full verse · Rowwad')}</Text>
          <Text style={[s.verse, { fontSize: 15 * scale, lineHeight: 22 * scale }]}>{fragment.verse}</Text>
        </View>
      ) : null}
      {sameAsVerse ? <Text style={s.note}>Rowwad (QuranEnc.com)</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  arRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 4 },
  word: { borderRadius: 14, paddingHorizontal: 8, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: C.priHi, borderColor: C.pri },
  focus: { borderColor: C.pri, borderStyle: 'dashed', backgroundColor: C.priSoft },
  correct: { backgroundColor: C.okHi, borderColor: C.ok },
  wrong: { backgroundColor: C.redSoft, borderColor: C.red },
  known: { backgroundColor: C.goldSoft, borderColor: C.gold },
  playing: { backgroundColor: C.priHi, borderColor: C.pri, transform: [{ scale: 1.06 }] },
  blank: { minWidth: 86, borderColor: C.lineDark, borderStyle: 'dashed', backgroundColor: C.bg },
  q: { fontFamily: F.bold, color: C.inkSoft, textAlign: 'center' },
  gloss: { fontFamily: F.medium, color: C.pri, textAlign: 'center', marginTop: -6, marginBottom: 6 },
  en: { fontFamily: F.text, color: C.ink, textAlign: 'center' },
  target: { fontFamily: F.bold, color: C.pri },
  hidden: { fontFamily: F.bold, color: C.lineDark, letterSpacing: 1 },
  note: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center', fontStyle: 'italic' },
  verseBox: { backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 },
  verseLabel: { fontFamily: F.bold, fontSize: 11, letterSpacing: 0.6, color: C.inkSoft, textTransform: 'uppercase' },
  verse: { fontFamily: F.text, color: C.inkSoft },
});
