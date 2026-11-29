import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { ArabicText } from '@/components/ArabicText';
import { DonateReminder } from '@/components/Donate';
import { REMINDER_STAGES } from '@/lib/donate';
import { HikeBadge } from '@/components/EtappeIcon';
import { Burst, ExerciseView, type ExerciseResult } from '@/components/Exercises';
import { PinButton } from '@/components/PinButton';
import { ArabicLine, Translation, type WordMark } from '@/components/Fragment';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card, Label, ProgressBar } from '@/components/ui';
import { stopSound, useSound, warmUpSound } from '@/components/usePlayer';
import { LEMMAS, LESSONS, PATH, campById, focusWord, isCamp, lessonById, levelOfItem, levelOfLesson, quranCoverage, refLabel, type Example, type Word } from '@/content';
import { preloadAudio, wordClip } from '@/lib/audio';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { go, goBack, goReplace } from '@/lib/nav';
import { useProgress, type Answer, type Reward } from '@/lib/progress';
import { GEMS } from '@/lib/rewards';
import { lessonExercises } from '@/lib/quiz';
import { nextPraise } from '@/lib/praise';
import { C, F, etappeOf, levelColor, restOfCamp, scaleOf, type LevelColor } from '@/theme';

/**
 * Lesson = one word form in QAC frequency order:
 * 0. New word  →  1. Word in verses (context)  →  2. Practice (spot in a new verse, meaning, fill in, match)  →  3. Done
 */
const STEPS = ['New word', 'The word in verses', 'Practice', 'Done'];

const locsOf = (e: Example) => e.words.map((w) => w.loc);

/** `key` resets state when moving straight from one lesson to the next. */
export default function LessonRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LessonScreen key={String(id)} id={String(id)} />;
}

function LessonScreen({ id }: { id: string }) {
  const lesson = lessonById(id);
  const p = useProgress();
  const sound = useSound();
  const finished = useRef(false);
  useEffect(() => {
    if (!lesson) return;
    // Zvuk se priprema tek kad se ekran otvori (poslije animacije prelaza), da ništa ne koči sam prelaz.
    const t = setTimeout(() => {
      void preloadAudio(lesson.examples.map(locsOf)).then(() => warmUpSound(wordClip(focusWord(lesson.examples[0]).loc, locsOf(lesson.examples[0]))));
    }, 380);
    return () => {
      clearTimeout(t);
      stopSound();
      // "Nastavi učiti" pamti nedovršenu lekciju tek pri izlasku (staza se ne iscrtava dok je lekcija otvorena)
      if (!finished.current) p.startLesson(lesson.id);
    };
  }, [lesson?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const scale = scaleOf(p.settings.fontScale);

  // What the learner knew BEFORE this lesson (frozen when the lesson opens).
  const [knownBefore] = useState(() => new Set(Object.keys(p.lemmas)));
  const [completedBefore] = useState(() => new Set(p.completed));
  // naučene riječi poslije ove lekcije (bez odmorišta)
  const learnedNow = [...new Set([...completedBefore, lesson?.id ?? ''])].filter((id) => id && !isCamp(id)).length;
  const [praise] = useState(nextPraise);
  const [exercises] = useState(() => (lesson ? lessonExercises(lesson, [...knownBefore].filter((k) => k !== lesson.lemma), LEMMAS[lesson.lemma]?.ar ?? lesson.title) : []));

  const [step, setStep] = useState(0);
  const [exIdx, setExIdx] = useState(0);
  const [results, setResults] = useState<ExerciseResult>([]);
  // odgovori se upisuju tek na kraju lekcije (jedno snimanje umjesto jednog po odgovoru)
  const answers = useRef<Answer[]>([]);
  const [reward, setReward] = useState<(Reward & { stars: number; levelDone: boolean }) | null>(null);
  // step 1: which verses the learner has "opened" by tapping the word
  const [opened, setOpened] = useState<Set<string>>(new Set());

  if (!lesson) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const info = LEMMAS[lesson.lemma];
  const grammarShown = (info?.grammar ?? '').split(/,\s*/).filter((x) => x && !(info?.meaning ?? '').includes(x)).join(', ');
  const color = levelColor(lesson.level);
  // Context: every example except the last, which is kept for "spot it in a new verse".
  const contextExamples = lesson.examples.length > 1 ? lesson.examples.slice(0, -1) : lesson.examples;
  const first = focusWord(lesson.examples[0]);
  const vid = (e: Example) => `${lesson.id}/${e.ref}`;

  /** End of lesson: points, stars, save progress (once). */
  const finish = (all: ExerciseResult) => {
    if (reward || finished.current) return;
    finished.current = true;
    const ok = all.filter((r) => r.correct).length;
    const acc = all.length ? ok / all.length : 1;
    const stars = acc >= 0.9 ? 3 : acc >= 0.6 ? 2 : 1;
    const lv = levelOfLesson(lesson.id);
    const levelDone = !!lv && lv.lessons.every((x) => x === lesson.id || completedBefore.has(x)) && !completedBefore.has(lesson.id);
    const r = p.finishLesson(lesson.id, lesson.lemma, { stars }, answers.current);
    setReward({ ...r, stars, levelDone });
    buzz.ok();
  };
  const goto = (n: number, all: ExerciseResult = results) => {
    if (n === 2 && exercises.length === 0) n = 3;
    if (n === 3) finish(all);
    setStep(n);
  };
  // sljedeći korak na putu: sljedeća riječ ili kamp (međukorak) na kraju dionice
  const nextItem = PATH[PATH.indexOf(lesson.id) + 1];
  const nextCamp = nextItem ? campById(nextItem) : undefined;
  const nextRest = nextCamp ? restOfCamp(nextCamp) : undefined;
  const progress = step >= 3 ? 1 : (step + (step === 2 && exercises.length ? exIdx / exercises.length : 0)) / 3;
  const allOpened = contextExamples.every((e) => opened.has(e.ref));

  const header = (
    <>
      <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={tr('Close lesson')} hitSlop={12} style={s.close}>
        <Ionicons name="close" size={28} color={C.inkSoft} />
      </Pressable>
      <View style={{ flex: 1 }}><ProgressBar value={progress} color={color.main} height={16} /></View>
    </>
  );

  let body: React.ReactNode = null;
  let footer: React.ReactNode = null;

  if (step === 0) {
    // Bez animacije pri otvaranju lekcije (na zahtjev korisnika).
    body = (
      <View style={{ gap: 14 }}>
        <View style={[s.kicker, { backgroundColor: color.soft }]}>
          <Ionicons name="sparkles" size={16} color={color.dark} />
          <Text style={[s.kickerText, { color: color.dark }]}>{tr(STEPS[0])} · #{LESSONS.indexOf(lesson) + 1}</Text>
        </View>
        {/* kompaktno: zvuk i riječ u istom redu (manje skrolanja) */}
        {/* učestalost i vrsta riječi: sitno, u kartici ispod riječi (jedan red manje za skrolanje) */}
        <View style={[s.wordCard, { borderColor: color.main, borderBottomColor: color.dark }]}>
          <View style={s.wordRow}>
            <Pressable onPress={() => sound.word(first.loc, locsOf(lesson.examples[0]))} accessibilityRole="button" accessibilityLabel={tr('Listen to the word')}
              hitSlop={8} style={({ pressed }) => [s.speaker, { backgroundColor: color.main, transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
              <Ionicons name="volume-high" size={22} color="#fff" />
            </Pressable>
            <ArabicText size={46 * scale} tight style={{ flexShrink: 1 }}>{info?.ar ?? lesson.title}</ArabicText>
          </View>
          <View style={s.miniFacts}>
            <Ionicons name="stats-chart" size={12} color={C.goldDark} />
            <Text style={[s.miniFact, { color: C.goldDark }]} maxFontSizeMultiplier={1.15}>{tr('{n}× in the Qur’an', { n: info?.freq ?? '?' })}</Text>
            {info?.pos ? <>
              <Text style={[s.miniFact, { color: C.inkSoft }]} maxFontSizeMultiplier={1.15}>·</Text>
              <Ionicons name="pricetag" size={12} color={color.dark} />
              <Text style={[s.miniFact, { color: color.dark }]} maxFontSizeMultiplier={1.15}>{info.pos}</Text>
            </> : null}
          </View>
        </View>
        {/* riječ i ajeti na jednom ekranu — nalog „Tippe das Wort …“ stoji samo na zelenom dugmetu dolje */}
        {/* 📌 se ne objašnjava u svakoj lekciji: dovoljan je znak kod ajeta (objašnjenje: Info i „Gespeicherte Verse“) */}
        {contextExamples.map((e, i) => (
          <ContextCard key={e.ref} example={e} index={i} color={color} scale={scale} known={knownBefore} lemma={lesson.lemma}
            onOpen={() => setOpened((o) => new Set(o).add(e.ref))} play={(loc) => sound.word(loc, locsOf(e))}
            playingLoc={sound.playing?.id === vid(e) ? sound.playing.loc : null}
            onVerse={() => sound.verse(vid(e), locsOf(e))} />
        ))}
      </View>
    );
    footer = <Btn title={allOpened ? tr('Practice') : tr('Tap the word in each verse')} icon={allOpened ? 'barbell' : undefined} color={color} disabled={!allOpened} onPress={() => goto(2)} />;
  }

  if (step === 2) {
    const ex = exercises[exIdx];
    body = ex && (
      <View style={{ gap: 12 }}>
        <Label>{tr(STEPS[2])} · {exIdx + 1} / {exercises.length}</Label>
        <ExerciseView key={exIdx} ex={ex} scale={scale} onDone={(r) => {
          for (const x of r) for (const k of x.lemmas) answers.current.push({ lemma: k, kind: ex.kind === 'spot' ? 'recognize' : 'choice', correct: x.correct });
          const all = [...results, ...r];
          setResults(all);
          if (exIdx + 1 < exercises.length) setExIdx(exIdx + 1); else goto(3, all);
        }} />
      </View>
    );
  }

  if (step === 3) {
    const lv = levelOfLesson(lesson.id);
    body = (
      <View style={{ gap: 12 }}>
        {/* naučena riječ: runolist (Edelweiss); kraj etape: Wanderabzeichen sa znakom etape */}
        {reward?.levelDone && lv
          ? <Animated.View entering={ZoomIn.springify().damping(9)} style={{ alignSelf: 'center' }}><HikeBadge symbol={etappeOf(lv.n).symbol} size={100} /></Animated.View>
          : null}
        {reward?.levelDone && lv ? (
          <Animated.Text entering={FadeInDown.delay(200)} style={[s.h1, { textAlign: 'center', color: color.dark, fontSize: 23 }]}>
            {/* „Die erste Etappe geschafft – 60 Bergkristalle gewonnen“: Fähnchen iz lekcija + ponavljanja na odmorištima ove etape */}
            {lv.done || tr('Level {n} conquered!', { n: lv.n })} – {tr('{g} crystals won', {
              g: lv.lessons.reduce((n, x) => n + (x === lesson.id ? reward.stars : p.stars[x] ?? 0), 0)
                + GEMS.camp * p.completed.filter((x) => x.startsWith(`camp-${lv.n}-`)).length,
            })}
          </Animated.Text>
        ) : (
          // naučena riječ: arapska pohvala + koliko riječi Kur'ana sada prepoznaješ i visina (pređeni put)
          // kompaktno (runolist + pohvala u jednom redu, brojke u jednom redu), da se lista značenja ispod vidi bez skrolanja
          <Animated.View entering={FadeInDown.delay(200)} style={{ gap: 4, alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Burst symbol="edelweiss" color={color.main} size={48} />
              <ArabicText size={26} tight style={{ color: color.dark, flexShrink: 1 }}>{praise}</ArabicText>
            </View>
            <Text style={s.known} maxFontSizeMultiplier={MAX_FONT_MULT}>
              {tr('Words learned so far: {n}', { n: learnedNow })}
              <Text style={{ color: color.dark, fontSize: 14 }}>{'\n'}{tr('{p}% of the Qur’an text', { p: quranCoverage([...completedBefore, lesson.id]) })}</Text>
            </Text>
          </Animated.View>
        )}
        {reward?.levelDone && lv && (
          <Animated.View entering={FadeInDown.delay(300)} style={{ gap: 6 }}>
            {lv.cheer ? <Text style={[s.levelDone, { fontFamily: F.bold, color: color.dark }]}>{lv.cheer}</Text> : null}
            <Text style={s.levelDone}>{stageStats(completedBefore, lesson.id)}</Text>
          </Animated.View>
        )}
        {/* etape 3, 7, 14, 20: podsjetnik na donaciju — odmah vidljiv (bez animacije i skrolanja), ostaje dok se ekran ne napusti */}
        {reward?.levelDone && lv && REMINDER_STAGES.has(lv.n) ? <DonateReminder /> : null}
        {/* naučena riječ i njena značenja u ajetima — odmah ispod naslova, da se vidi bez skrolanja */}
        <Animated.View entering={FadeInDown.delay(300)}>
          {/* kompaktno: značenje sitnije, manji razmaci (manje skrolanja) */}
          <Card style={{ gap: 2, alignItems: 'center', paddingVertical: 10 }}>
            <ArabicText size={34 * scale} tight>{info?.ar ?? lesson.title}</ArabicText>
            {info?.meaning ? <Text style={[s.meaningAll, { fontSize: 15 * scale, lineHeight: 20 * scale }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{info.meaning}</Text> : null}
            {/* bez duplih podataka: dijelovi gramatike koji već stoje u značenju („männlich Mehrzahl“) se ne ponavljaju */}
            {grammarShown ? <Text style={s.grammar} maxFontSizeMultiplier={MAX_FONT_MULT}>{grammarShown}</Text> : null}
            <Label style={{ marginTop: 4 }}>{tr('Meaning in these verses')}</Label>
            {lesson.examples.map((e) => {
              const w = focusWord(e);
              return (
                <Pressable key={e.ref} onPress={() => sound.word(w.loc, locsOf(e))} style={s.row} accessibilityRole="button" accessibilityLabel={tr('Listen to {w}', { w: w.ar })}>
                  <ArabicText size={24 * scale} center={false} tight>{w.ar}</ArabicText>
                  <Text style={[s.rowEn, { fontSize: 15 * scale }]} maxFontSizeMultiplier={MAX_FONT_MULT}>„{w.gloss}“</Text>
                  <Text style={s.rowRef}>{e.ref}</Text>
                </Pressable>
              );
            })}
          </Card>
        </Animated.View>
        {/* nagrada: Fähnchen (ocjena) = isto toliko Bergkristalle — vidljiva veza */}
        <Animated.View entering={FadeInDown.delay(350)} style={s.rewardLine}>
          <View style={s.rewardVal}>
            {[1, 2, 3].map((i) => <Ionicons key={i} name="flag" size={22} color={i <= (reward?.stars ?? 0) ? C.gold : C.lockedDark} />)}
          </View>
          <Text style={s.rewardEq}>=</Text>
          <View style={s.rewardVal}>
            <Ionicons name="diamond" size={20} color="#7B4FC9" />
            <Text style={[s.rewardNum, { color: '#7B4FC9' }]}>+{reward?.gems ?? 0}</Text>
          </View>
        </Animated.View>
        {/* objašnjenja samo na početku puta (prvih 5 riječi), poslije ih učenik zna */}
        {completedBefore.size < 5 ? <Text style={s.rewardHint} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('1 flag = 1 crystal · spend them at the hut kiosk')}</Text> : null}
        {/* kraj etape 3, 7, 14 i 20: samo podsjetnik — vodi na ekran „Spenden“ (Google Play) */}
        {/* prelaz u novu etapu: savjet za 📌 spremljene versteile kao PDF */}
        {reward?.levelDone && lv ? (
          <Animated.View entering={FadeInDown.delay(520)}>
            <Pressable onPress={() => go('/gespeichert')} accessibilityRole="button" style={({ pressed }) => [s.tip, pressed && { opacity: 0.8 }]}>
              <Text style={s.tipIcon}>📌</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.tipTitle}>{tr('Tip: your saved verses as a PDF')}</Text>
                <Text style={s.tipText}>{p.saved.length
                  ? tr('You have saved {n} parts of verses. Save them as a PDF and learn them by heart – also without the app.', { n: p.saved.length })
                  : tr('Save parts of verses with 📌 – then you can keep them as a PDF and learn them by heart.')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          </Animated.View>
        ) : null}
        {/* nove Wanderschuhe: ponuda je na odmorištu kraja etape (poslije obaveznog ponavljanja cijele etape) */}
        {completedBefore.size < 5 ? <Text style={s.reviewHint} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('This word comes back for review – less and less often.')}</Text> : null}
      </View>
    );
    footer = (
      // oba dugmeta u jednom redu (manje mjesta u podnožju → lista značenja ostaje vidljiva)
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'stretch' }}>
        {/* „Pfad“ uvijek u jednom redu (small: manja slova, smanje se ako ne stanu) */}
        <Btn kind="secondary" small title={tr('Path')} icon="map" onPress={() => goReplace('/')} style={nextItem ? { flexGrow: 0, flexBasis: '34%' } : { flex: 1 }} />
        {nextItem ? (
          <Btn small title={nextRest ? tr('Take a break') : tr('Next word')} icon="arrow-forward" symbol={nextRest?.symbol}
            color={levelColor(levelOfItem(nextItem)?.n ?? lesson.level)} style={{ flex: 1 }}
            onPress={() => goReplace(isCamp(nextItem) ? { pathname: '/kamp/[id]', params: { id: nextItem } } : { pathname: '/lekcija/[id]', params: { id: nextItem } })} />
        ) : null}
      </View>
    );
  }

  // svaki novi korak i svaka nova vježba počinje od vrha ekrana
  return <Screen header={header} footer={footer} tint={color.soft} etappe={lesson.level} scrollKey={`${step}-${exIdx}`}>{body}</Screen>;
}

/** „Bravo! 3 Etappen hast du schon geschafft – das sind 15 % des Wortschatzes dieser App.“ (stanje poslije ove lekcije) */
/** kraj etape: koliko je riječi naučeno (metri su samo u pozadini staze) */
function stageStats(before: Set<string>, now: string) {
  const done = (id: string) => id === now || before.has(id);
  const words = LESSONS.filter((l) => done(l.id)).length;
  if (words >= LESSONS.length) return tr('Bravo! You now know all {n} words in this app.', { n: LESSONS.length });
  return tr('Bravo! Words learned so far: {w} of {t}.', { w: words, t: LESSONS.length });
}


/** One verse as an example: the target word is marked; tapping shows its meaning in this verse. */
function ContextCard({ example, index, color, scale, known, lemma, onOpen, play, playingLoc, onVerse }: {
  example: Example; index: number; color: LevelColor; scale: number; known: Set<string>; lemma: string;
  onOpen: () => void; play: (loc: string) => void; playingLoc: string | null; onVerse: () => void;
}) {
  const [shown, setShown] = useState<Set<string>>(new Set());
  const target = focusWord(example);
  const marks: Record<string, WordMark> = {};
  // već naučene riječi u ajetu su označene zlatno
  for (const w of example.words) if (w.loc !== target.loc && w.form && w.form !== lemma && known.has(w.form)) marks[w.loc] = 'known';
  // druge tapnute riječi: označene, a ako su već naučene, ispod stoji kratko značenje
  for (const loc of shown) if (loc !== target.loc) marks[loc] = 'active';
  marks[target.loc] = shown.has(target.loc) ? 'active' : 'focus';
  if (playingLoc) marks[playingLoc] = 'playing';
  const glossOf = (w: Word) => w.gloss || (w.form && w.form !== lemma && known.has(w.form) ? LEMMAS[w.form]?.short ?? '' : '');
  const tap = (w: Word) => {
    buzz.tap(); play(w.loc);
    setShown((x) => new Set(x).add(w.loc));
    if (w.loc === target.loc) onOpen();
  };
  return (
    <Card style={{ gap: 4, padding: 12 }}>
      {/* kompaktno zaglavlje: broj · sura i ajet · 📌 · ▶ */}
      <View style={s.cardHead}>
        <View style={[s.num, { backgroundColor: color.main }]}><Text style={s.numText}>{index + 1}</Text></View>
        <Text style={s.ref} numberOfLines={1}>{refLabel(example)}</Text>
        <PinButton fragment={example} color={color} compact />
        <Pressable onPress={onVerse} accessibilityRole="button" accessibilityLabel={playingLoc ? tr('Stop') : tr('Listen word by word')} hitSlop={8}>
          <Ionicons name={playingLoc ? 'stop-circle' : 'play-circle'} size={34} color={color.main} />
        </Pressable>
      </View>
      <ArabicLine words={example.words} marks={marks} scale={scale} onPress={tap} glosses={shown} glossOf={glossOf} />
      {shown.has(target.loc) && (
        <Text style={[s.meaning, { fontSize: 15 * scale, lineHeight: 20 * scale, color: color.dark }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Here: “{g}”', { g: target.gloss })}</Text>
      )}
      {/* značenje ciljne riječi u prijevodu se otkriva tek kad se riječ tapne */}
      <Translation fragment={example} scale={scale * 0.9} hideTarget={!shown.has(target.loc)} fullVerse={false} />
    </Card>
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  kickerText: { fontFamily: F.bold, fontSize: 14 },
  wordCard: { backgroundColor: C.card, borderRadius: 24, borderWidth: 3, borderBottomWidth: 6, paddingTop: 8, paddingBottom: 8, paddingHorizontal: 16, alignItems: 'center', gap: 2 },
  wordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  miniFacts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 5 },
  miniFact: { fontFamily: F.bold, fontSize: 12 },
  speaker: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: F.bold, color: '#fff', fontSize: 13 },
  ref: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft, flex: 1 },
  meaning: { fontFamily: F.bold, textAlign: 'center' },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: C.line, paddingBottom: 4, alignSelf: 'stretch' },
  rowEn: { fontFamily: F.medium, color: C.ink, flex: 1 },
  rowRef: { fontFamily: F.text, fontSize: 13, color: C.inkSoft },
  meaningAll: { fontFamily: F.bold, color: C.ink, textAlign: 'center' },
  grammar: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  levelDone: { fontFamily: F.medium, fontSize: 17, color: C.ink, textAlign: 'center', lineHeight: 25 },
  known: { fontFamily: F.bold, fontSize: 16, color: C.ink, textAlign: 'center', lineHeight: 22 },
  rewardLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, alignSelf: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, paddingVertical: 8, paddingHorizontal: 18 },
  rewardEq: { fontFamily: F.bold, fontSize: 20, color: C.inkSoft },
  rewardHint: { fontFamily: F.text, fontSize: 12, color: C.inkSoft, textAlign: 'center', marginTop: -6 },
  reviewHint: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  // „BERG / KRISTALLE“ ide u dva reda; ostale oznake ostaju u jednom
  // manji font: „KRISTALLE“ i „METER“ staju u jedan red
  rewardLabel: { fontFamily: F.bold, fontSize: 9.5, lineHeight: 12, letterSpacing: 0.3, color: C.inkSoft, textAlign: 'center' },
  rewardVal: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  rewardNum: { fontFamily: F.bold, fontSize: 18 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12 },
  noteText: { fontFamily: F.bold, fontSize: 15, flexShrink: 1 },
  noteSub: { fontFamily: F.text, fontSize: 13, color: C.inkSoft },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.priSoft },
  tipIcon: { fontSize: 22 },
  tipTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  tipText: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 18, marginTop: 2 },
  badgeIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
