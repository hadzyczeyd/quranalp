import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '@/theme';

/**
 * Arapski tekst s dovoljno prostora iznad i ispod reda.
 * Amiri Quran ima visoke harakate i znakove ispod reda. Na Androidu fiksni `lineHeight` (manji od prirodne visine fonta)
 * odsiječe kasru, tačke i znakove iznad — zato se tamo visina reda NE zadaje: Android uzme prirodnu visinu fonta
 * (s includeFontPadding), a dodaje se samo mali razmak. Na webu/iOS-u lineHeight ostaje (tamo ne siječe).
 */
export function ArabicText({ size, children, style, center = true, tight }: {
  size: number; children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean;
  /** manji razmak između redova (i dalje dovoljno za harakate iznad i ispod) */
  tight?: boolean;
}) {
  const android = Platform.OS === 'android';
  const lh = tight ? 1.85 : 2.15;
  return (
    <Text
      style={[
        s.ar,
        android
          ? { fontSize: size, paddingTop: Math.round(size * 0.06), paddingBottom: Math.round(size * 0.12) }
          : { fontSize: size, lineHeight: Math.round(size * lh), paddingTop: Math.round(size * (tight ? 0.04 : 0.08)), paddingBottom: Math.round(size * (tight ? 0.16 : 0.22)) },
        center && { textAlign: 'center' },
        style,
      ]}
      {...(android ? { includeFontPadding: true, textBreakStrategy: 'simple' as const } : null)}>
      {children}
    </Text>
  );
}

const s = StyleSheet.create({
  ar: { fontFamily: F.arabic, color: C.ink, writingDirection: 'rtl' },
});
