import { Pressable, StyleSheet, Text } from 'react-native';

import type { Fragment } from '@/content';
import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

/**
 * 📌 Spremi dio ajeta za učenje napamet (lista „Gespeicherte Verse“, PDF).
 * Stoji uz svaki primjer ajeta: u lekciji, u vježbama, na odmorištu i u ponavljanju.
 * Isti dio ajeta se sprema samo jednom, i kad je primjer u više lekcija.
 */
export function PinButton({ fragment, color }: { fragment: Fragment; color?: { main: string; dark: string; soft: string } }) {
  const p = useProgress();
  const id = 'id' in fragment && typeof fragment.id === 'string' ? fragment.id : null;
  if (!id) return null;
  const on = p.isSaved(id);
  const c = color ?? { main: C.pri, dark: C.priDark, soft: C.priSoft };
  return (
    <Pressable onPress={() => { buzz.tap(); p.toggleSaved(id); }} accessibilityRole="button" accessibilityState={{ selected: on }} hitSlop={6}
      style={[s.pin, on && { backgroundColor: c.soft, borderColor: c.main }]}>
      <Text style={[s.pinText, on && { color: c.dark }]}>📌 {on ? tr('Saved') : tr('Save')}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  pin: { alignSelf: 'flex-end', borderWidth: 1.5, borderColor: C.line, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: C.card },
  pinText: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
});
