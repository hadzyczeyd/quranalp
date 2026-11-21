import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ReviewSession } from '@/components/ReviewSession';
import { Screen } from '@/components/Screen';
import { Body, Btn } from '@/components/ui';
import { PATH, campById, isCamp, lessonById, quranCoverage } from '@/content';
import { tr } from '@/lib/i18n';
import { memoItems } from '@/lib/memo';
import { go, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { reviewItems, shuffle } from '@/lib/quiz';
import { levelColor, restOfCamp } from '@/theme';

/**
 * Kamp = međukorak na kraju dionice (10 riječi): kratko ponavljanje upravo naučenih riječi.
 * Nosi ime i znak odmorišta prema pejzažu etape (Waldhütte, Almhütte, Berghütte, na kraju Ziel erreicht).
 * Tek poslije kampa se otvara sljedeća dionica puta.
 */
/** Rečenice za motivaciju na odmorištu (ALP_korr.docx), naizmjence. */
const CHEERS = ['Take a deep breath.', 'You have truly earned your rest.', 'Step by step to the goal.'];

export default function CampRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CampScreen key={String(id)} id={String(id)} />;
}

function CampScreen({ id }: { id: string }) {
  const camp = campById(id);
  const p = useProgress();
  const keys = (camp?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // vježbe za sve riječi dionice (najviše 8 pitanja + spoji parove), redom pomiješano
  const [items] = useState(() => reviewItems(shuffle(keys), 8));
  if (!camp) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const color = levelColor(camp.level);
  const next = PATH[PATH.indexOf(camp.id) + 1];
  const nextLesson = next && !isCamp(next) ? lessonById(next) : undefined;
  const rest = restOfCamp(camp);
  // 📌 po izboru: pinovani dijelovi ajeta ove dionice (+ ranije „Noch üben“) za učenje napamet
  const memoCount = memoItems(camp.id, p.saved, p.memo).length;
  return (
    <ReviewSession items={items} label={`${tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft} etappe={camp.level}
      doneTitle={tr(rest.done)} doneSymbol={rest.symbol} doneText={tr(CHEERS[(camp.level + camp.k) % CHEERS.length])}
      doneNote={tr('With your words you already recognise {p}% of all words in the Qur’an.', { p: quranCoverage(p.completed) })}
      onFinish={(answers, xp) => p.finishCamp(camp.id, answers, xp)}
      extraFooter={memoCount === 0 && !nextLesson ? null : (
        <>
          {memoCount > 0 ? (
            <Btn kind="secondary" title={`📌 ${tr('Memorise verses')} (${memoCount})`}
              onPress={() => go({ pathname: '/auswendig', params: { camp: camp.id } })} />
          ) : null}
          {nextLesson ? (
            <Btn title={tr('Next word')} icon="arrow-forward" color={levelColor(nextLesson.level)}
              onPress={() => goReplace({ pathname: '/lekcija/[id]', params: { id: nextLesson.id } })} />
          ) : null}
        </>
      )} />
  );
}

