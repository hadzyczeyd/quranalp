import { StyleSheet, Text, View } from 'react-native';

import { Btn, Card, Label } from '@/components/ui';
import { LEVELS, lessonById, levelOfItem, type Level } from '@/content';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { QF_STORES, needQf, qfBytes, qfMissing, setQf, useQf } from '@/lib/qfAudio';
import { QF_ALLOWED, QF_CREDIT } from '@/lib/qfAudio.shared';
import { C, F } from '@/theme';

const locsOf = (ids: string[]) => ids.flatMap((id) => lessonById(id)?.examples.flatMap((e) => e.words.map((w) => w.loc)) ?? []);
const stageLocs = (lv: Level) => [...new Set(locsOf(lv.lessons))];

/** Uključi i odmah počni s riječima do sljedećeg odmorišta. */
function useSwitchOn() {
  const { nextLesson } = useProgress();
  return () => {
    const part = levelOfItem(nextLesson ?? '')?.sections.find((ls) => ls.includes(nextLesson ?? '')) ?? LEVELS[0].sections[0];
    void setQf(true).then(() => needQf(locsOf(part.slice(Math.max(0, part.indexOf(nextLesson ?? ''))))));
  };
}

const About = () => (
  <>
    <Text style={s.text}>{tr('The app downloads the recordings from the Quran Foundation (about 1 MB per lesson, 55 MB per stage) and keeps them only in the app. After that they also play offline. The server sees your IP address.')}</Text>
    <Text style={s.text}>{tr('Without them you hear the built-in voice.')}</Text>
  </>
);

/** Početni ekran: pita jednom; poslije se mijenja samo u postavkama. */
export function WordAudioAsk() {
  const q = useQf();
  const switchOn = useSwitchOn();
  if (!QF_ALLOWED || !q.ready || q.asked) return null;
  return (
    <Card style={{ gap: 10 }}>
      <Text style={s.title}>{tr('Would you like to hear each word in a separate recording?')}</Text>
      <About />
      <View style={s.row}>
        <Btn small kind="secondary" title={tr('Not now')} onPress={() => void setQf(false)} style={{ flex: 1 }} />
        <Btn small title={tr('Switch on')} onPress={switchOn} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

/** Postavke: uključi, preuzmi cijelu etapu, isključi i obriši. */
export function WordAudioCard() {
  const q = useQf();
  const p = useProgress();
  const switchOn = useSwitchOn();
  if (!QF_ALLOWED || !q.ready) return null;
  const level = levelOfItem(p.nextLesson ?? '') ?? LEVELS[LEVELS.length - 1];
  return (
    <Card style={{ gap: 10 }}>
      <Label>{tr('Word recordings')}</Label>
      {q.on ? <WordAudioOn level={level} files={q.files} pending={q.pending} /> : (
        <>
          <About />
          <Btn kind="secondary" icon="volume-high" title={tr('Switch on')} onPress={switchOn} />
        </>
      )}
      {q.failed && <Text style={[s.text, { color: C.red }]}>{tr('Download failed. Check internet and storage space.')}</Text>}
      {/* oznaka izvora koju traži dozvola */}
      <Text style={s.credit}>{QF_CREDIT}</Text>
    </Card>
  );
}

function WordAudioOn({ level, files, pending }: { level: Level; files: number; pending: number }) {
  const locs = stageLocs(level);
  return (
    <>
      {!QF_STORES ? <Text style={s.text}>{tr('Switched on. The words play directly from the internet.')}</Text>
        // veličina se računa tek kad se ništa ne preuzima (prolazi kroz sve fajlove)
        : pending > 0 ? <Text style={s.text}>{tr('Downloading – {n} left', { n: pending })}</Text> : (
          <>
            <Text style={s.text}>{tr('Switched on. {n} recordings saved ({mb} MB).', { n: files, mb: Math.round(qfBytes(files) / 1048576) })}</Text>
            {qfMissing(locs, files) > 0
              ? <Btn kind="secondary" icon="download" title={tr('Download all of stage {n}', { n: level.n })} onPress={() => needQf(locs)} />
              : <Text style={s.text}>{tr('Stage {n} is downloaded.', { n: level.n })}</Text>}
          </>
        )}
      <Btn kind="secondary" icon="trash" title={tr('Switch off and delete')} onPress={() => void setQf(false)} />
    </>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: F.bold, fontSize: 18, color: C.ink, lineHeight: 24 },
  text: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
  credit: { fontFamily: F.text, fontSize: 13, color: C.inkSoft },
  row: { flexDirection: 'row', gap: 10 },
});
