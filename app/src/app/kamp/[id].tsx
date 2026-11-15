import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ReviewSession } from '@/components/ReviewSession';
import { Screen } from '@/components/Screen';
import { Body, Btn } from '@/components/ui';
import { LEVELS, PATH, campById, isCamp, lessonById } from '@/content';
import { tr } from '@/lib/i18n';
import { goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { reviewItems, shuffle } from '@/lib/quiz';
import { REST, levelColor, restOf } from '@/theme';

/**
 * Kamp = međukorak na kraju dionice (10 riječi): kratko ponavljanje upravo naučenih riječi.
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
  // vježbe za sve riječi dionice (najviše 8 pitanja + spoji parove), redom pomiješano
  const [items] = useState(() => reviewItems(shuffle(keys), 8));
  if (!camp) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const color = levelColor(camp.level);
  const next = PATH[PATH.indexOf(camp.id) + 1];
  const nextLesson = next && !isCamp(next) ? lessonById(next) : undefined;
  const rest = restOf(camp.level, camp.k === LEVELS[camp.level - 1]?.sections.length);
  return (
    <ReviewSession items={items} label={`${tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft}
      doneTitle={tr('Camp reached!')} doneIcon={rest === REST.ziel ? 'trophy' : 'bonfire'}
      onFinish={(answers, xp) => p.finishCamp(camp.id, answers, xp)}
      extraFooter={nextLesson ? (
        <Btn title={tr('Next word')} icon="arrow-forward" color={levelColor(nextLesson.level)}
          onPress={() => goReplace({ pathname: '/lekcija/[id]', params: { id: nextLesson.id } })} />
      ) : null} />
  );
}

