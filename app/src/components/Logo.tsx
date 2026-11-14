import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * Znak aplikacije (isti crtež kao ikonica, vidi content/icon.mjs):
 * ledena planina, šareni hvatovi za penjanje (Handhold) vode do zastave na vrhu (Darajah = stepen).
 */
export const LOGO = {
  mountain: 'M120,860 L512,190 L904,860 Z',
  shade: 'M512,190 L904,860 L650,860 L566,520 Z',
  snow: 'M512,190 L606,351 L566,334 L528,378 L486,334 L418,351 Z',
  holds: [
    { x: 300, y: 772, r: 38, c: '#F2B53A' },
    { x: 404, y: 676, r: 34, c: '#F07A5A' },
    { x: 346, y: 584, r: 31, c: '#2BB3A3' },
    { x: 446, y: 500, r: 29, c: '#F2B53A' },
    { x: 410, y: 416, r: 26, c: '#F07A5A' },
  ],
  flag: 'M518,104 L602,130 L518,156 Z',
};

export function Logo({ size = 120, background = true }: { size?: number; background?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1024">
      <Defs>
        <LinearGradient id="lg-bg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5BB8EE" />
          <Stop offset="0.6" stopColor="#2470BC" />
          <Stop offset="1" stopColor="#163F7A" />
        </LinearGradient>
        <LinearGradient id="lg-ice" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#E4F2FC" />
          <Stop offset="1" stopColor="#B4D7F1" />
        </LinearGradient>
      </Defs>
      {background && <Rect width={1024} height={1024} rx={230} fill="url(#lg-bg)" />}
      {background && (
        <G opacity={0.55}>
          <Circle cx={190} cy={230} r={7} fill="#fff" /><Circle cx={820} cy={300} r={6} fill="#fff" />
          <Circle cx={760} cy={170} r={4} fill="#fff" /><Circle cx={260} cy={420} r={4} fill="#fff" />
        </G>
      )}
      <G transform="translate(0 34)">
      <Path d="M600,860 L782,500 L974,860 Z" fill="#3E86C9" />
      <Path d="M782,500 L830,592 L800,582 L780,612 L758,584 L736,592 Z" fill="#DCEEFB" />
      <Path d={LOGO.mountain} fill="url(#lg-ice)" />
      <Path d={LOGO.shade} fill="#8FC0E6" />
      <Path d={LOGO.snow} fill="#FFFFFF" />
      {LOGO.holds.map((h, i) => (
        <G key={i}>
          <Circle cx={h.x} cy={h.y + 6} r={h.r} fill="rgba(15,34,54,0.18)" />
          <Circle cx={h.x} cy={h.y} r={h.r} fill={h.c} />
          <Circle cx={h.x - h.r * 0.3} cy={h.y - h.r * 0.3} r={h.r * 0.28} fill="rgba(255,255,255,0.55)" />
        </G>
      ))}
      <Line x1={514} y1={196} x2={514} y2={96} stroke="#0F2236" strokeWidth={12} strokeLinecap="round" />
      <Path d={LOGO.flag} fill="#F2B53A" />
      <Path d="M70,860 Q512,812 954,860 Q512,900 70,860 Z" fill="#FFFFFF" opacity={0.9} />
      </G>
    </Svg>
  );
}
