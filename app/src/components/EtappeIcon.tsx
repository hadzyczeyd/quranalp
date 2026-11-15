/**
 * Simbol etape (lista „20 Etappen – Quran-Wortwanderung“): bijeli znak na tamnozelenom krugu,
 * minimalistički prirodni stil iz priloženih ikona, nacrtan kao vektor da je oštar u svakoj veličini.
 * `SymbolIcon` je isti znak bez kruga (za dugmad, čvorove odmorišta i značke).
 */
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { etappeOf, type EtappeSymbol } from '@/theme';

const GREEN = '#2F5E3E';
const CREAM = '#FBF7EE';
const LOCKED = '#B7C6D4';

const pine = (x: number, y: number, s: number) =>
  `M${x},${y - 36 * s} L${x + 11 * s},${y - 21 * s} L${x + 6 * s},${y - 21 * s} L${x + 14 * s},${y - 8 * s} L${x - 14 * s},${y - 8 * s} L${x - 6 * s},${y - 21 * s} L${x - 11 * s},${y - 21 * s} Z M${x - 2.5 * s},${y - 8 * s} L${x + 2.5 * s},${y - 8 * s} L${x + 2.5 * s},${y} L${x - 2.5 * s},${y} Z`;

/** Znak u koordinatama 0–100; `fg` boja znaka, `bg` boja podloge (za izreze: vrata, sočiva, pukotine). */
function Glyph({ symbol, fg, bg }: { symbol: EtappeSymbol; fg: string; bg: string }) {
  const line = { stroke: fg, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  switch (symbol) {
    case 'pin':
      return (
        <G>
          <Path d="M50,20 C38,20 30,29 30,41 C30,55 50,79 50,79 C50,79 70,55 70,41 C70,29 62,20 50,20 Z" fill={fg} />
          <Circle cx={50} cy={40} r={7.5} fill={bg} />
        </G>
      );
    case 'grass':
      return (
        <G fill={fg}>
          <Path d="M36,76 C36,61 32,49 23,38 C36,45 42,59 43,76 Z" />
          <Path d="M46,76 C46,58 48,41 52,25 C57,42 57,59 55,76 Z" />
          <Path d="M58,76 C60,61 66,48 78,40 C70,52 66,64 65,76 Z" />
        </G>
      );
    case 'trees2':
      return <Path d={`${pine(37, 80, 1.3)} ${pine(63, 80, 1.3)}`} fill={fg} />;
    case 'trees3':
      return <Path d={`${pine(27, 77, 1)} ${pine(73, 77, 1)} ${pine(50, 81, 1.3)}`} fill={fg} />;
    case 'hut':
      return (
        <G>
          <Path d="M22,50 L50,27 L78,50" {...line} strokeWidth={7} />
          <Path d="M32,48 L50,34 L68,48 L68,75 L32,75 Z" fill={fg} />
          <Rect x={44} y={58} width={12} height={17} rx={1.5} fill={bg} />
        </G>
      );
    case 'sun':
      return (
        <G>
          <Circle cx={50} cy={50} r={12} fill={fg} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const r = (a * Math.PI) / 180;
            return <Path key={a} d={`M${50 + Math.cos(r) * 19},${50 + Math.sin(r) * 19} L${50 + Math.cos(r) * 27},${50 + Math.sin(r) * 27}`} {...line} strokeWidth={5} />;
          })}
        </G>
      );
    case 'flower':
      return (
        <G>
          <Path d="M50,52 L50,78" {...line} strokeWidth={4.5} />
          <Ellipse cx={45} cy={73} rx={8} ry={3.5} fill={fg} />
          {[0, 72, 144, 216, 288].map((a) => {
            const r = ((a - 90) * Math.PI) / 180;
            return <Circle key={a} cx={50 + Math.cos(r) * 11} cy={40 + Math.sin(r) * 11} r={8.5} fill={fg} />;
          })}
          <Circle cx={50} cy={40} r={5.5} fill="#E3BE6A" />
        </G>
      );
    case 'slope':
      return (
        <G>
          <Path d="M18,74 L40,46 L50,58 L63,40 L82,74 Z" fill={fg} />
          <Path d="M63,40 L63,25" {...line} strokeWidth={3} />
          <Path d="M64,25 L73,29 L64,33 Z" fill={fg} />
        </G>
      );
    case 'binoculars':
      return (
        <G fill={fg}>
          <Rect x={27} y={33} width={17} height={22} rx={5} />
          <Rect x={56} y={33} width={17} height={22} rx={5} />
          <Rect x={42} y={40} width={16} height={9} rx={2} />
          <Circle cx={34} cy={61} r={13} />
          <Circle cx={66} cy={61} r={13} />
          <Circle cx={34} cy={61} r={6.5} fill={bg} />
          <Circle cx={66} cy={61} r={6.5} fill={bg} />
        </G>
      );
    case 'rocks':
      return (
        <G>
          <Path d="M34,74 L31,57 L43,40 L61,35 L75,48 L80,74 Z" fill={fg} strokeLinejoin="round" />
          <Path d="M17,76 L21,63 L32,58 L43,65 L45,76 Z" fill={fg} />
          <Path d="M54,40 L57,52 L52,60 M66,56 L71,63" stroke={bg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M14,78 L86,78" {...line} strokeWidth={3} />
        </G>
      );
    case 'peaks':
      return (
        <G>
          <Path d="M14,74 L37,40 L49,57 L62,33 L86,74 Z" fill={fg} />
          <Path d="M30,51 L35,55 L39,50 L44,54 M55,46 L60,50 L64,45 L70,50" stroke={bg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
      );
    case 'path':
      return (
        <G>
          <Path d="M30,80 C58,76 70,66 52,59 C34,52 38,41 58,37 C68,35 70,28 62,22" {...line} strokeWidth={11} />
          <Path d="M30,80 C58,76 70,66 52,59 C34,52 38,41 58,37 C68,35 70,28 62,22" stroke={bg} strokeWidth={2.5} strokeDasharray="4 5" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'hiker':
      return (
        <G>
          <Circle cx={51} cy={24} r={6.5} fill={fg} />
          <Rect x={36} y={35} width={10} height={17} rx={3} fill={fg} />
          <Path d="M50,35 L46,54 M46,54 L40,77 M46,54 L56,64 L54,77 M50,39 L58,49" {...line} strokeWidth={6.5} />
          <Path d="M62,44 L66,79" {...line} strokeWidth={3} />
        </G>
      );
    case 'flag':
      return (
        <G fill={fg}>
          <Rect x={31} y={21} width={5.5} height={58} rx={2.5} />
          <Path d="M36,25 L72,25 L63,38 L72,51 L36,51 Z" />
        </G>
      );
  }
}

/** `ring`: bijeli rub (na obojenoj podlozi). `locked`: sivo, dok etapa nije otključana. */
export const EtappeIcon = memo(function EtappeIcon({ n, size = 40, locked, ring }: { n: number; size?: number; locked?: boolean; ring?: boolean }) {
  const bg = locked ? LOCKED : GREEN;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {ring ? <Circle cx={50} cy={50} r={50} fill={CREAM} /> : null}
      <Circle cx={50} cy={50} r={ring ? 45 : 50} fill={bg} />
      <G opacity={locked ? 0.9 : 1}><Glyph symbol={etappeOf(n).symbol} fg={CREAM} bg={bg} /></G>
    </Svg>
  );
});

/**
 * Planinarska cipela za čvorove riječi na stazi (po predlošku: smeđa koža, žute pertle, tamni đon).
 * `pale`: blijeda, dok čvor nije dostignut; inače pune, tople boje.
 */
const BOOT = {
  strong: { upper: '#C98745', upperDark: '#A8692F', collar: '#5C4A3C', toe: '#5C4A3C', mid: '#F1E2BE', sole: '#474C4A', lace: '#F2C14E', eye: '#D5D9DC', stitch: '#F3D3A2' },
  pale: { upper: '#E2D2C1', upperDark: '#D4C1AD', collar: '#C3B8AD', toe: '#C3B8AD', mid: '#F3EEE4', sole: '#B5BEC6', lace: '#ECE2C0', eye: '#E3E7EA', stitch: '#EFE4D6' },
};
export const BootIcon = memo(function BootIcon({ size = 40, pale }: { size?: number; pale?: boolean }) {
  const c = pale ? BOOT.pale : BOOT.strong;
  return (
    <Svg width={size} height={size} viewBox="6 8 88 88">
      {/* đon s rebrima */}
      <Path d="M12,78 L89,78 L89,84 L84,84 L82,90 L75,90 L73,84 L65,84 L63,90 L56,90 L54,84 L46,84 L44,90 L37,90 L35,84 L27,84 L25,90 L18,90 L16,84 L12,84 Z" fill={c.sole} />
      {/* svijetli srednji đon */}
      <Path d="M12,70 Q50,75 89,68 L89,78 L12,78 Z" fill={c.mid} />
      {/* koža */}
      <Path d="M15,72 L18,38 Q19,25 30,22 L46,20 Q53,21 53,30 L55,44 Q67,51 80,55 Q90,59 89,69 Q55,75 15,72 Z" fill={c.upper} />
      <Path d="M15,72 L17,50 Q24,54 26,72 Z" fill={c.upperDark} />
      {/* kapica prstiju i ovratnik */}
      <Path d="M73,57 Q88,59 89,69 L72,71 Q69,63 73,57 Z" fill={c.toe} />
      <Path d="M21,31 Q23,18 34,17 L47,16 Q55,17 54,26 L53,30 Q40,26 21,31 Z" fill={c.collar} />
      {/* šav */}
      <Path d="M19,66 Q50,69 84,64" stroke={c.stitch} strokeWidth={1.6} strokeDasharray="3 3" fill="none" />
      {/* pertle i ušice */}
      <Path d="M49,31 L58,37 M53,39 L62,44 M57,46 L66,50 M62,52 L71,55" stroke={c.lace} strokeWidth={3} strokeLinecap="round" />
      {[[50, 32], [54, 40], [58, 47], [63, 53]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={2.3} fill={c.eye} />)}
    </Svg>
  );
});

/** Samo znak, bez kruga: `color` boja znaka, `bg` boja na kojoj stoji. */
export const SymbolIcon = memo(function SymbolIcon({ symbol, size = 30, color = '#fff', bg }: { symbol: EtappeSymbol; size?: number; color?: string; bg: string }) {
  return (
    <Svg width={size} height={size} viewBox="16 16 68 68">
      <Glyph symbol={symbol} fg={color} bg={bg} />
    </Svg>
  );
});
