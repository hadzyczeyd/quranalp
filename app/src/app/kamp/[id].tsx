import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Kiosk } from '@/components/Kiosk';
import { ReviewSession } from '@/components/ReviewSession';
import { Screen } from '@/components/Screen';
import { Body, Btn } from '@/components/ui';
import { LESSONS, PATH, campById, isCamp, lessonById, quranCoverage } from '@/content';
import { tr } from '@/lib/i18n';
import { memoItems } from '@/lib/memo';
import { go, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { reviewItems, shuffle } from '@/lib/quiz';
import { altitudeWordsLabel, levelColor, restOfCamp } from '@/theme';

/**
 * Kamp = međukorak na kraju dionice (10 riječi): kratko ponavljanje upravo naučenih riječi.
 * Nosi ime i znak odmorišta prema pejzažu etape (Waldhütte, Almhütte, Berghütte, na kraju Ziel erreicht).
 * Tek poslije kampa se otvara sljedeća dionica puta.
 */
export default function CampRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CampScreen key={String(id)} id={String(id)} />;
}

function CampScreen({ id }: { id: string }) {
  const camp = campById(id);
  const p = useProgress();
  const keys = (camp?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // kratko igranje za riječi dionice (najviše 8 pitanja, bez „Finde die Paare“ — to je u vježbama lekcije), pomiješano
  const [items] = useState(() => reviewItems(shuffle(keys), 8, { match: false }));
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
  return (
    <ReviewSession items={items} label={`${tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft} etappe={camp.level}
      doneTitle={tr(rest.done)} doneSymbol={rest.symbol}
      doneNote={`${tr('You know {n} of the {t} most frequent words – that is {p}% of the Qur’an text.', { n: learned, t: LESSONS.length, p: quranCoverage(p.completed) })}\n${tr('You are now at {m}.', { m: altitudeWordsLabel(learned) })}`}
      onFinish={(answers) => p.finishCamp(camp.id, answers)}
      doneExtra={<Kiosk />}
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

