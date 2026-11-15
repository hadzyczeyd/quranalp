import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

import { F } from '@/theme';

/**
 * Znak QuranALP (isti crtež kao ikonica, vidi content/icon.mjs): planine sa snijegom,
 * staza vodi od otvorene knjige prema vrhu. Boje iz logotipa: tamnozelena, zlatna, sivozelena.
 */
export const BRAND = { green: '#0F4A24', gold: '#B98A26', teal: '#5E8C86', path: '#F3D99B' };
const SNOW = '#FFFFFF';
/** odnos visine i širine znaka (viewBox 1000×660) */
const RATIO = 0.66;

export function Logo({ size = 120 }: { size?: number }) {
  const { green: g, gold: au, teal: t, path } = BRAND;
  return (
    <Svg width={size} height={size * RATIO} viewBox="0 0 1000 660">
      <Defs>
        <ClipPath id="qa-above"><Path d="M0,0 H1000 V468 Q690,436 500,548 Q310,436 0,468 Z" /></ClipPath>
      </Defs>
      <G clipPath="url(#qa-above)">
        <Path d="M150,520 L340,270 L520,520 Z" fill={t} />
        <Path d="M283,345 L340,270 L394,345 L366,330 L346,352 L322,328 Z" fill={SNOW} />
        <Path d="M520,520 L700,290 L880,520 Z" fill={t} />
        <Path d="M646,359 L700,290 L754,359 L728,344 L706,366 L684,342 Z" fill={SNOW} />
        <Path d="M150,520 L340,270 L520,520 M520,520 L700,290 L880,520" stroke={t} strokeWidth={18} strokeLinejoin="miter" fill="none" />
        <Path d="M250,560 L520,130 L790,560 Z" fill={g} />
        <Path d="M447,246 L520,130 L593,246 L560,228 L536,262 L512,232 L482,252 Z" fill={SNOW} />
        <Path d="M250,560 L520,130 L790,560" stroke={g} strokeWidth={22} strokeLinejoin="miter" fill="none" />
        <Path d="M425,566 C495,500 615,474 638,428 C650,400 630,382 600,376 L606,354 C654,358 684,392 668,436 C646,494 572,526 572,566 Z" fill={path} />
      </G>
      <Path d="M110,505 Q330,470 500,585 M890,505 Q670,470 500,585" stroke={au} strokeWidth={30} strokeLinecap="round" fill="none" />
      <Path d="M70,565 Q310,530 500,640 M930,565 Q690,530 500,640" stroke={g} strokeWidth={30} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Ime aplikacije kao u logotipu: „Quran“ tamnozeleno, „ALP“ zlatno. */
export function BrandName({ size = 30, style }: { size?: number; style?: object }) {
  return (
    <Text style={[s.name, { fontSize: size }, style]} accessibilityRole="header" numberOfLines={1}>
      Quran<Text style={{ color: BRAND.gold }}>ALP</Text>
    </Text>
  );
}

/** Znak + ime, jedno ispod drugog (učitavanje, dobrodošlica). */
export function BrandLockup({ size = 200 }: { size?: number }) {
  return (
    <View style={s.lockup}>
      <Logo size={size} />
      <BrandName size={size * 0.2} style={{ marginTop: size * 0.02 }} />
    </View>
  );
}

const s = StyleSheet.create({
  name: { fontFamily: F.bold, color: BRAND.green, letterSpacing: 0.2 },
  lockup: { alignItems: 'center' },
});
