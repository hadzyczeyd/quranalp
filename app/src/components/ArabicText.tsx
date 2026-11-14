import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '@/theme';

/**
 * Arapski tekst s dovoljno prostora iznad i ispod reda.
 * Amiri Quran ima visoke harakate i znakove ispod reda; s premalim
 * lineHeight-om telefon odsiječe donji dio slova (iOS i Android).
 */
export function ArabicText({ size, children, style, center = true }: {
  size: number; children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean;
}) {
  return (
    <Text
      style={[
        s.ar,
        { fontSize: size, lineHeight: Math.round(size * 2.15), paddingTop: Math.round(size * 0.08), paddingBottom: Math.round(size * 0.22) },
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
