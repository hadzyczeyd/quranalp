import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C } from '@/theme';

import { MountainFooter } from './Scenery';

/**
 * Screen frame: safe area, scroll, limited width on large screens, fixed footer.
 * `tint` = level colour: soft sky gradient + quiet mountain silhouette at the bottom.
 */
export function Screen({ children, footer, header, tint, mountains }: {
  children: ReactNode; footer?: ReactNode; header?: ReactNode; tint?: string; mountains?: string;
}) {
  const { width } = useWindowDimensions();
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      {tint ? <LinearGradient colors={[tint, C.bg, '#FFFFFF']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} /> : null}
      {mountains ? <MountainFooter color={mountains} width={width} /> : null}
      {header && <View style={[s.inner, s.header]}>{header}</View>}
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={[s.inner, { gap: 18 }]}>{children}</View>
      </ScrollView>
      {footer && <View style={[s.inner, s.footer]}>{footer}</View>}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, paddingVertical: 16 },
  inner: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 16 },
  header: { paddingTop: 8, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: { paddingTop: 8, paddingBottom: 12, gap: 10 },
});
