import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Burst } from '@/components/Exercises';
import { Kiosk } from '@/components/Kiosk';
import { ReviewSession } from '@/components/ReviewSession';
import { Screen } from '@/components/Screen';
import { Body, Btn } from '@/components/ui';
import { MAX_FONT_MULT } from '@/lib/fit';
import { LEVELS, PATH, campById, isCamp, isStageEndCamp, lessonById, quranCoverage } from '@/content';
import { tr } from '@/lib/i18n';
import { memoItems } from '@/lib/memo';
import { go, goBack, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { GEMS } from '@/lib/rewards';
import { campPairs } from '@/lib/quiz';
import { C, F, levelColor, restOfCamp } from '@/theme';

/**
 * Odmorište na kraju dionice (10 riječi): odmori se, pa ponovi.
 *  1. dolazak: „Rastplatz erreicht!“ — Erfrischung u Hüttenkiosku PO IZBORU, „Wörter wiederholen“ OBAVEZNO;
 *  2. ponavljanje („Finde die Paare“); tek tada se odmorište računa kao pređeno;
 *  3. „Wanderung fortsetzen“ → sljedeća riječ (prije ponavljanja sljedeća dionica ostaje zaključana).
 */
export default function CampRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CampScreen key={String(id)} id={String(id)} />;
}

function CampScreen({ id }: { id: string }) {
  const camp = campById(id);
  const p = useProgress();
  const keys = (camp?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // zadnje odmorište etape: ponavljanje riječi CIJELE etape (15 riječi na 3 ekrana) i ponuda novih Wanderschuhe
  const level = camp ? LEVELS[camp.level - 1] : undefined;
  const stageEnd = !!camp && isStageEndCamp(camp.id);
  const stageKeys = (level?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // ponavljanje: „Finde die Paare“ — 10 riječi (ova dionica + ranije naučene) na 2 ekrana
  const [items] = useState(() => (stageEnd ? campPairs(stageKeys, [], 15) : campPairs(keys, Object.keys(p.lemmas))));
  const [phase, setPhase] = useState<'rest' | 'review'>('rest');
  if (!camp) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const color = levelColor(camp.level);
  const next = PATH[PATH.indexOf(camp.id) + 1];
  const nextLesson = next && !isCamp(next) ? lessonById(next) : undefined;
  const rest = restOfCamp(camp);
  // 📌 po izboru: pinovani dijelovi ajeta ove dionice (+ ranije „Noch üben“) za učenje napamet
  const memoCount = memoItems(camp.id, p.saved, p.memo).length;
  const learned = p.completed.filter((x) => !isCamp(x)).length;

  if (phase === 'rest' && items.length > 0) {
    return (
      <Screen tint={color.soft} etappe={camp.level}
        header={(
          <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={12} style={s.close}>
            <Ionicons name="close" size={28} color={C.inkSoft} />
          </Pressable>
        )}
        footer={<Btn title={`🔁 ${tr('Review words')}`} color={color} onPress={() => setPhase('review')} />}>
        <Burst symbol={rest.symbol} color={color.main} size={72} />
        <Text style={[s.h1, { color: color.main }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{stageEnd ? tr('Stage {n} done!', { n: camp.level }) : tr(rest.done)}</Text>
        {/* brojke sitno — ističu se dva koraka odmora */}
        <Text style={s.note} maxFontSizeMultiplier={MAX_FONT_MULT}>
          {tr('Words learned so far: {n}', { n: learned })} · {tr('That is {p}% of the Qur’an text.', { p: quranCoverage(p.completed) })}
        </Text>
        {stageEnd && camp.level < LEVELS.length ? (
          // kraj etape: nove cipele po izboru (vrijede od sljedeće etape)
          <>
            <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>1. {tr('Buy new hiking boots (if you like)')} <Text style={s.optional}>({tr('if you like')})</Text></Text>
            <Pressable onPress={() => go('/trgovina')} accessibilityRole="button" style={({ pressed }) => [s.boots, pressed && { opacity: 0.8 }]}>
              <Text style={{ fontSize: 26 }}>🥾</Text>
              <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>
                {tr('New hiking boots for stage {n}?', { n: camp.level + 1 })}{'\n'}
                <Text style={s.optional}>{tr('You have {g} crystals. Choose new boots in the equipment shop.', { g: p.gems })}</Text>
              </Text>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          </>
        ) : (
          <>
            <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>1. {tr('Get a refreshment')} <Text style={s.optional}>({tr('if you like')})</Text></Text>
            <Kiosk />
          </>
        )}
        <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>2. {tr(stageEnd ? 'Review the words of the whole stage' : 'Review words')} <Text style={[s.optional, { color: color.dark }]}>– {tr('then the hike goes on')} (+{stageEnd ? GEMS.stageReview : GEMS.camp} 💎)</Text></Text>
        {/* 📌 spremljeni dijelovi ajeta: dugme se pojavi poslije ponavljanja — ovdje se najavi */}
        {memoCount > 0 ? (
          <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>3. 📌 {tr('Memorise verses')} ({memoCount}) <Text style={s.optional}>({tr('if you like')})</Text></Text>
        ) : null}
      </Screen>
    );
  }
  return (
    <ReviewSession items={items} label={`${tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft} etappe={camp.level}
      doneTitle={tr('Words reviewed!')} doneSymbol={rest.symbol}
      onFinish={(answers) => p.finishCamp(camp.id, answers)}
      extraFooter={memoCount === 0 && !nextLesson ? null : (
        <>
          {memoCount > 0 ? (
            <Btn kind="secondary" title={`📌 ${tr('Memorise verses')} (${memoCount})`}
              onPress={() => go({ pathname: '/auswendig', params: { camp: camp.id } })} />
          ) : null}
          {nextLesson ? (
            <Btn title={tr(rest.next)} icon="arrow-forward" color={levelColor(nextLesson.level)}
              onPress={() => goReplace({ pathname: '/lekcija/[id]', params: { id: nextLesson.id } })} />
          ) : null}
        </>
      )} />
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 24, textAlign: 'center' },
  note: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft, textAlign: 'center', lineHeight: 18 },
  step: { fontFamily: F.bold, fontSize: 18, color: C.ink, marginTop: 4 },
  optional: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft },
  boots: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.card, borderWidth: 2, borderColor: C.gold },
  bootsText: { flex: 1, fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 21 },
});
