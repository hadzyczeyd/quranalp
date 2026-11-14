/**
 * Planinski pejzaž (SVG) s parallax efektom:
 * - HomeBackdrop: fiksna pozadina početnog ekrana (sunce, oblaci, daleki vrhovi) koja se pri skrolu sporo pomjera
 * - LevelScene: ilustrovana "razglednica" svakog nivoa (3 sloja planina u boji zone), slojevi se pomjeraju različitom brzinom
 * - Trail: vijugava isprekidana staza između čvorova + ukrasi zone (borovi, stijene, snijeg, kristali)
 */
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { tr } from '@/lib/i18n';
import { C, F, altitudeLabel, zoneOf, type LevelColor } from '@/theme';

/** Deterministički "slučajni" brojevi da isti nivo uvijek ima iste vrhove. */
function rng(seed: number) {
  let a = seed * 9301 + 49297;
  return () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
}

interface Peak { x: number; y: number; w: number }
function peaks(seed: number, width: number, height: number, count: number, minH: number, maxH: number): Peak[] {
  const r = rng(seed);
  const out: Peak[] = [];
  for (let i = 0; i < count; i++) {
    const x = (width / (count - 1)) * i + (r() - 0.5) * (width / count) * 0.8;
    const y = height - (minH + r() * (maxH - minH));
    out.push({ x, y, w: (width / count) * (0.9 + r() * 0.7) });
  }
  return out;
}
/** Planinski greben kao jedna linija kroz vrhove i doline. */
function ridgePath(ps: Peak[], width: number, height: number) {
  const pts = [...ps].sort((a, b) => a.x - b.x);
  let d = `M0,${height} L0,${pts[0].y + (height - pts[0].y) * 0.5}`;
  pts.forEach((p, i) => {
    const prev = pts[i - 1];
    if (prev) {
      const vx = (prev.x + p.x) / 2;
      const vy = Math.max(prev.y, p.y) + (height - Math.max(prev.y, p.y)) * 0.45;
      d += ` L${vx},${vy}`;
    }
    d += ` L${p.x},${p.y}`;
  });
  d += ` L${width},${pts[pts.length - 1].y + (height - pts[pts.length - 1].y) * 0.5} L${width},${height} Z`;
  return d;
}
/** Snježna kapa na vrhu. */
function capPath(p: Peak, height: number) {
  const h = (height - p.y) * 0.22;
  const w = p.w * 0.16;
  return `M${p.x - w},${p.y + h} L${p.x},${p.y} L${p.x + w},${p.y + h} L${p.x + w * 0.45},${p.y + h * 0.7} L${p.x},${p.y + h * 1.05} L${p.x - w * 0.4},${p.y + h * 0.72} Z`;
}
function pine(x: number, y: number, s: number) {
  return `M${x},${y - 30 * s} L${x + 9 * s},${y - 14 * s} L${x + 5 * s},${y - 14 * s} L${x + 12 * s},${y} L${x - 12 * s},${y} L${x - 5 * s},${y - 14 * s} L${x - 9 * s},${y - 14 * s} Z`;
}

type ZoneIcon = ReturnType<typeof zoneOf>['icon'];

/** Tri sloja planina; `snow` dodaje snježne kape, `trees` borove u prvom planu. */
function MountainLayer({ seed, width, height, fill, count, minH, maxH, snow, trees, treeFill }: {
  seed: number; width: number; height: number; fill: string; count: number; minH: number; maxH: number;
  snow?: boolean; trees?: boolean; treeFill?: string;
}) {
  const ps = useMemo(() => peaks(seed, width, height, count, minH, maxH), [seed, width, height, count, minH, maxH]);
  // položaji drveća se računaju jednom (ranije su se mijenjali pri svakom iscrtavanju, pa je drveće "skakalo")
  const pines = useMemo(() => {
    const r = rng(seed + 7);
    return Array.from({ length: 9 }, (_, i) => pine((width / 9) * i + r() * 20, height + 2, 0.9 + r() * 0.6));
  }, [seed, width, height]);
  return (
    <Svg width={width} height={height}>
      <Path d={ridgePath(ps, width, height)} fill={fill} />
      {snow && ps.map((p, i) => <Path key={i} d={capPath(p, height)} fill="#FFFFFF" opacity={0.92} />)}
      {trees && pines.map((d, i) => <Path key={i} d={d} fill={treeFill ?? fill} />)}
    </Svg>
  );
}

/** Paleta scene za zonu (zaključan nivo je sivo-ledeni). */
function scenePalette(color: LevelColor, unlocked: boolean) {
  // zaključan nivo: blijeda verzija boje zone (vidi se šta čeka gore), bez sunca i jakih tonova
  if (!unlocked) return { sky: [color.soft, '#F1F5F9'], far: `${color.main}22`, mid: `${color.main}38`, near: `${color.dark}50`, tree: `${color.dark}70` };
  return { sky: [color.sky, color.soft], far: `${color.main}55`, mid: `${color.main}AA`, near: color.dark, tree: color.main };
}

/** Razglednica nivoa s parallaxom: dalji slojevi se pri skrolu pomjeraju manje od bližih. */
export function LevelScene({ n, name, subtitle, color, unlocked, scrollY, baseY, vh, width }: {
  n: number; name: string; subtitle: string; color: LevelColor; unlocked: boolean;
  scrollY: SharedValue<number>; baseY: SharedValue<number>; vh: number; width: number;
}) {
  const H = 170;
  const zone = zoneOf(n);
  const pal = scenePalette(color, unlocked);
  const snowy = zone.icon === 'snow' || zone.icon === 'diamond' || zone.icon === 'triangle';
  const layer = (factor: number) => () => {
    'worklet';
    const rel = baseY.get() - scrollY.get() - vh * 0.45;
    return { transform: [{ translateY: interpolate(rel, [-vh, vh], [-34 * factor, 34 * factor], 'clamp') }] };
  };
  const far = useAnimatedStyle(layer(0.45));
  const mid = useAnimatedStyle(layer(0.9));
  const w = Math.max(1, width);
  return (
    <View style={[s.scene, { height: H }]} accessibilityRole="header" accessibilityLabel={`${tr('Level {n}', { n })}, ${name}${unlocked ? '' : `, ${tr('locked')}`}`}>
      <Svg width={w} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`sky${n}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={pal.sky[0]} />
            <Stop offset="1" stopColor={pal.sky[1]} />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={H} fill={`url(#sky${n})`} />
        {zone.icon === 'diamond' && unlocked
          ? <G>{[18, 64, 120, 190, 250, 300].map((x, i) => <Circle key={i} cx={(x / 320) * w} cy={14 + ((i * 37) % 50)} r={1.6} fill="#FFFFFF" opacity={0.9} />)}</G>
          : null}
        <Circle cx={w * 0.8} cy={34} r={16} fill={zone.icon === 'diamond' ? '#FFFFFF' : '#FFF6D8'} opacity={unlocked ? 0.9 : 0.5} />
      </Svg>
      <Animated.View style={[s.layer, far]}>
        <MountainLayer seed={n * 3 + 1} width={w} height={H} fill={pal.far} count={6} minH={110} maxH={150} snow={snowy} />
      </Animated.View>
      <Animated.View style={[s.layer, mid]}>
        <MountainLayer seed={n * 5 + 2} width={w} height={H} fill={pal.mid} count={5} minH={80} maxH={125} snow={snowy} />
      </Animated.View>
      {/* prednji plan (brdo s drvećem) miruje — pomjeraju se samo daleke planine */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <MountainLayer seed={n * 7 + 3} width={w} height={H} fill={pal.near} count={4} minH={44} maxH={70}
          trees={zone.icon === 'leaf' || zone.icon === 'triangle'} treeFill={pal.tree} />
      </View>
      <View style={s.sceneLabel}>
        <View style={[s.sceneIcon, { backgroundColor: unlocked ? color.main : C.lockedDark }]}>
          <Ionicons name={unlocked ? (zone.icon as ZoneIcon) : 'lock-closed'} size={16} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.sceneTitle}>{tr('Level {n}', { n })} · {name}</Text>
          <Text style={s.sceneSub}>{subtitle}</Text>
        </View>
        <View style={s.alt}><Text style={s.altText}>{altitudeLabel(n)}</Text></View>
      </View>
    </View>
  );
}

/** Tiha silueta planina u dnu ekrana (lekcija, ponavljanje). */
export function MountainFooter({ color, width, height = 160 }: { color: string; width: number; height?: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <MountainLayer seed={5} width={width} height={height} fill={`${color}18`} count={6} minH={height * 0.45} maxH={height * 0.9} snow />
      <View style={StyleSheet.absoluteFill}>
        <MountainLayer seed={9} width={width} height={height} fill={`${color}22`} count={5} minH={height * 0.15} maxH={height * 0.45} />
      </View>
    </View>
  );
}

/** Fiksna pozadina početnog ekrana: sunce, oblaci i daleki vrhovi koji se pri penjanju (skrolu) polako spuštaju. */
export function HomeBackdrop({ scrollY, color, width, height }: { scrollY: SharedValue<number>; color: LevelColor; width: number; height: number }) {
  const sink = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(scrollY.get() * 0.05, 160) }] }));
  const sinkSlow = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(scrollY.get() * 0.025, 90) }] }));
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: -((scrollY.get() * 0.06) % (width + 200)) + 100 }] }));
  const H = Math.round(height * 0.42);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[{ position: 'absolute', top: height * 0.12, left: 0, right: 0 }, drift]}>
        <Svg width={width + 200} height={120}>
          {[[40, 30, 1], [230, 70, 0.8], [380, 24, 1.2]].map(([x, y, sc], i) => (
            <G key={i} opacity={0.75}>
              <Circle cx={x} cy={y + 10} r={14 * sc} fill="#FFFFFF" />
              <Circle cx={x + 16 * sc} cy={y} r={18 * sc} fill="#FFFFFF" />
              <Circle cx={x + 36 * sc} cy={y + 10} r={13 * sc} fill="#FFFFFF" />
              <Rect x={x - 6 * sc} y={y + 10} width={48 * sc} height={14 * sc} rx={7 * sc} fill="#FFFFFF" />
            </G>
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, sinkSlow]}>
        <MountainLayer seed={11} width={width} height={H} fill={`${color.main}22`} count={6} minH={H * 0.45} maxH={H * 0.85} snow />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, sink]}>
        <MountainLayer seed={23} width={width} height={Math.round(H * 0.7)} fill={`${color.main}33`} count={5} minH={H * 0.2} maxH={H * 0.5} />
      </Animated.View>
    </View>
  );
}

/** Vijugava staza kroz čvorove (završeni dio u boji nivoa) + ukrasi zone sa strane. */
export function Trail({ xs, row, cy, width, doneUpTo, color, zone, unlocked }: {
  xs: number[]; row: number; cy: number; width: number; doneUpTo: number; color: LevelColor; zone: ZoneIcon; unlocked: boolean;
}) {
  const pts = xs.map((x, i) => [x, i * row + cy] as const);
  const seg = (from: number, to: number) => {
    if (to <= from) return '';
    let d = `M${pts[from][0]},${pts[from][1]}`;
    for (let i = from; i < to; i++) {
      const [x0, y0] = pts[i]; const [x1, y1] = pts[i + 1];
      d += ` C${x0},${y0 + row * 0.5} ${x1},${y1 - row * 0.5} ${x1},${y1}`;
    }
    return d;
  };
  const last = pts.length - 1;
  const done = Math.max(0, Math.min(doneUpTo, last));
  const deco = unlocked ? color.main : C.lockedDark;
  return (
    <Svg width={width} height={pts.length * row} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path d={seg(0, last)} stroke={C.lockedDark} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />
      {done > 0 && <Path d={seg(0, done)} stroke={color.main} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />}
      {pts.map(([x, y], i) => {
        if (i % 4 !== 2) return null; // ukras na suprotnoj strani od krajnjeg pomaka čvora
        const side = x > width / 2 ? -1 : 1;
        const dx = width / 2 + side * Math.min(140, width * 0.38);
        if (zone === 'leaf') return <Path key={i} d={pine(dx, y + 18, 1)} fill={deco} opacity={0.35} />;
        if (zone === 'triangle') return <Path key={i} d={`M${dx - 18},${y + 16} L${dx - 4},${y - 10} L${dx + 6},${y + 2} L${dx + 18},${y + 16} Z`} fill={deco} opacity={0.3} />;
        if (zone === 'snow') return (
          <G key={i} opacity={0.45}>
            <Path d={pine(dx, y + 18, 1)} fill={deco} />
            <Path d={`M${dx},${y - 12} L${dx + 5},${y - 4} L${dx - 5},${y - 4} Z`} fill="#FFFFFF" />
          </G>
        );
        return <Path key={i} d={`M${dx},${y - 16} L${dx + 9},${y} L${dx},${y + 16} L${dx - 9},${y} Z`} fill={deco} opacity={0.35} />;
      })}
    </Svg>
  );
}

const s = StyleSheet.create({
  scene: { borderRadius: 22, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)' },
  layer: { position: 'absolute', left: 0, right: 0, bottom: -34, top: 34 },
  sceneLabel: {
    position: 'absolute', left: 10, right: 10, top: 10, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 16, paddingVertical: 7, paddingHorizontal: 10,
  },
  sceneIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sceneTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  sceneSub: { fontFamily: F.text, fontSize: 12, color: C.inkSoft },
  alt: { backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  altText: { fontFamily: F.bold, fontSize: 11, color: '#fff' },
});
