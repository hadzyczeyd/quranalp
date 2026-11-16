import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '@/theme';

/**
 * Arapski tekst s dovoljno prostora iznad i ispod reda.
 * Amiri Quran ima visoke harakate i znakove ispod reda; s premalim
 * lineHeight-om telefon odsiječe donji dio slova (iOS i Android).
 */
export function ArabicText({ size, children, style, center = true, tight }: {
  size: number; children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean;
  /** manji razmak između redova ajeta (i dalje dovoljno za harakate iznad i ispod) */
  tight?: boolean;
}) {
  const lh = tight ? 1.8 : 2.15;
  return (
    <Text
      style={[
        s.ar,
        { fontSize: size, lineHeight: Math.round(size * lh), paddingTop: Math.round(size * (tight ? 0.04 : 0.08)), paddingBottom: Math.round(size * (tight ? 0.16 : 0.22)) },
        center && { textAlign: 'center' },
        style,
      ]}
      // Android: dodatni razmak fonta pomaže da donji znakovi ne budu odsječeni
      {...(Platform.OS === 'android' ? { includeFontPadding: true } : null)}>
      {children}
    </Text>
  );
}

const s = StyleSheet.create({
  ar: { fontFamily: F.arabic, color: C.ink, writingDirection: 'rtl' },
});
