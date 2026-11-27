import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { C, F } from '@/theme';

/**
 * Arapski tekst s dovoljno prostora iznad i ispod reda.
 * Amiri Quran ima visoke harakate i znakove ispod reda. Na Androidu fiksni `lineHeight` (manji od prirodne visine fonta)
 * odsiječe kasru, tačke i znakove iznad — zato se tamo visina reda NE zadaje: Android uzme prirodnu visinu fonta
 * (s includeFontPadding: ~1,86 em iznad i ~0,91 em ispod osnovne linije). Na webu/iOS-u lineHeight ostaje.
 *
 * Mjereno za svih 5112 arapskih riječi u aplikaciji (27.11.2026): harakati idu najviše 1,42 em iznad i 0,89 em ispod
 * osnovne linije. Gornjih ~0,44 em Android rezerve je uvijek prazno (zato je prored bio velik) — uklanja se negativnom
 * marginom od 0,34 em; donji dio ostaje cijeli (tanwīn ispod مُّسْتَقِيمٍ). Sistemsko povećanje slova ne djeluje na arapski
 * (pločice imaju fiksnu visinu; veličinu bira „Textgröße“ u aplikaciji), inače se kasra odsiječe.
 */
export function ArabicText({ size, children, style, center = true, tight }: {
  size: number; children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean;
  /** manji razmak između redova (i dalje dovoljno za harakate iznad i ispod) */
  tight?: boolean;
}) {
  const android = Platform.OS === 'android';
  const lh = tight ? 1.85 : 2.15;
  // Android siječe crtež bočno tačno na širini teksta; znakovi na kraju riječi izlaze do 0,23 em lijevo
  // (ۢ u أَلِيمٌۢ, nula ۠ u أَنَا۠, medda u إِذَآ) i 0,08 em desno. Nevidljivi razmak (NBSP, ne skraćuje se na kraju reda)
  // s obje strane proširi tekst, pa znak ostane vidljiv.
  const body = android && typeof children === 'string' ? ` ${children} ` : children;
  return (
    <Text
      style={[
        s.ar,
        android
          ? { fontSize: size, marginTop: -Math.round(size * 0.34), paddingBottom: Math.round(size * 0.03) }
          : { fontSize: size, lineHeight: Math.round(size * lh), paddingTop: Math.round(size * (tight ? 0.04 : 0.08)), paddingBottom: Math.round(size * (tight ? 0.16 : 0.22)) },
        center && { textAlign: 'center' },
        style,
      ]}
      maxFontSizeMultiplier={1}
      {...(android ? { includeFontPadding: true, textBreakStrategy: 'simple' as const } : null)}>
      {body}
    </Text>
  );
}

const s = StyleSheet.create({
  ar: { fontFamily: F.arabic, color: C.ink, writingDirection: 'rtl' },
});
