/**
 * Planinski pejzaž (SVG) s parallax efektom:
 * - HomeBackdrop: fiksna pozadina početnog ekrana (sunce, oblaci, daleki vrhovi) koja se pri skrolu sporo pomjera
 * - LevelScene: ilustrovana "razglednica" svakog nivoa (3 sloja planina u boji zone), slojevi se pomjeraju različitom brzinom
 * - Trail: vijugava isprekidana staza između čvorova + ukrasi predjela (borovi, cvijeće, kamenje, snježni vrhovi)
 * Predio, simbol i boja svake etape su u theme.ts (lista „20 Etappen – Quran-Wortwanderung“).
 */
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { tr } from '@/lib/i18n';
import { C, F, altitudeLabel, etappeOf, type Land, type LevelColor } from '@/theme';

import { EtappeIcon } from './EtappeIcon';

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

/** Izgled scene po predjelu etape (lista „20 Etappen“). */
const LAND: Record<Land, { farSnow: boolean; midSnow: boolean; midTrees: boolean; nearTrees: boolean; flowers: boolean; rocks: boolean; mid: [number, number]; near: [number, number] }> = {
  tal: { farSnow: true, midSnow: false, midTrees: false, nearTrees: true, flowers: false, rocks: false, mid: [60, 95], near: [30, 50] },
  wiese: { farSnow: true, midSnow: false, midTrees: false, nearTrees: false, flowers: true, rocks: false, mid: [60, 95], near: [30, 48] },
  wald: { farSnow: true, midSnow: false, midTrees: true, nearTrees: true, flowers: false, rocks: false, mid: [70, 105], near: [44, 66] },
  lichtung: { farSnow: true, midSnow: false, midTrees: true, nearTrees: false, flowers: true, rocks: false, mid: [70, 105], near: [30, 48] },
  alm: { farSnow: true, midSnow: false, midTrees: false, nearTrees: false, flowers: true, rocks: false, mid: [80, 120], near: [36, 56] },
  hang: { farSnow: true, midSnow: false, midTrees: false, nearTrees: true, flowers: false, rocks: false, mid: [85, 125], near: [50, 76] },
  fels: { farSnow: true, midSnow: true, midTrees: false, nearTrees: false, flowers: false, rocks: true, mid: [85, 125], near: [44, 70] },
  hoch: { farSnow: true, midSnow: true, midTrees: false, nearTrees: false, flowers: false, rocks: true, mid: [90, 130], near: [50, 76] },
  gipfel: { farSnow: true, midSnow: true, midTrees: false, nearTrees: false, flowers: false, rocks: false, mid: [95, 135], near: [55, 82] },
};

/** Sloj planina; `snow` dodaje snježne kape, `trees` borove, `flowers` cvijeće, `rocks` kamenje u prvom planu. */
function MountainLayer({ seed, width, height, fill, count, minH, maxH, snow, trees, treeFill, flowers, rocks }: {
  seed: number; width: number; height: number; fill: string; count: number; minH: number; maxH: number;
  snow?: boolean; trees?: boolean; treeFill?: string; flowers?: boolean; rocks?: boolean;
}) {
  const ps = useMemo(() => peaks(seed, width, height, count, minH, maxH), [seed, width, height, count, minH, maxH]);
  // položaji drveća/cvijeća/kamenja se računaju jednom (ranije su se mijenjali pri svakom iscrtavanju, pa je drveće "skakalo")
  const deco = useMemo(() => {
    const r = rng(seed + 7);
    return {
      pines: Array.from({ length: 9 }, (_, i) => pine((width / 9) * i + r() * 20, height + 2, 0.9 + r() * 0.6)),
      flowers: Array.from({ length: 16 }, (_, i) => ({ x: (width / 16) * i + r() * 14, y: height - 5 - r() * 16, c: i % 3 === 0 ? '#F4D06F' : '#FFFFFF' })),
      rocks: Array.from({ length: 6 }, (_, i) => {
        const x = (width / 6) * i + r() * 30; const w = 14 + r() * 16; const h = 8 + r() * 12;
        return `M${x - w},${height + 1} L${x - w * 0.6},${height - h * 0.7} L${x - w * 0.1},${height - h} L${x + w * 0.5},${height - h * 0.6} L${x + w},${height + 1} Z`;
      }),
    };
  }, [seed, width, height]);
  return (
    <Svg width={width} height={height}>
      <Path d={ridgePath(ps, width, height)} fill={fill} />
      {snow && ps.map((p, i) => <Path key={i} d={capPath(p, height)} fill="#FFFFFF" opacity={0.92} />)}
      {trees && deco.pines.map((d, i) => <Path key={i} d={d} fill={treeFill ?? fill} />)}
      {rocks && deco.rocks.map((d, i) => <Path key={i} d={d} fill={treeFill ?? fill} opacity={0.8} />)}
      {flowers && deco.flowers.map((f, i) => <Circle key={i} cx={f.x} cy={f.y} r={2.2} fill={f.c} opacity={0.9} />)}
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
  const land = etappeOf(n).land;
  const look = LAND[land];
  const pal = scenePalette(color, unlocked);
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
        {land === 'gipfel' && unlocked
          ? <G>{[18, 64, 120, 190, 250, 300].map((x, i) => <Circle key={i} cx={(x / 320) * w} cy={14 + ((i * 37) % 50)} r={1.6} fill="#FFFFFF" opacity={0.9} />)}</G>
          : null}
        <Circle cx={w * 0.8} cy={34} r={land === 'lichtung' ? 20 : 16} fill={land === 'gipfel' ? '#FFFFFF' : land === 'lichtung' ? '#FFE9A8' : '#FFF6D8'} opacity={unlocked ? 0.9 : 0.5} />
      </Svg>
      <Animated.View style={[s.layer, far]}>
        <MountainLayer seed={n * 3 + 1} width={w} height={H} fill={pal.far} count={6} minH={110} maxH={150} snow={look.farSnow} />
      </Animated.View>
      <Animated.View style={[s.layer, mid]}>
        <MountainLayer seed={n * 5 + 2} width={w} height={H} fill={pal.mid} count={5} minH={look.mid[0]} maxH={look.mid[1]} snow={look.midSnow}
          trees={look.midTrees} treeFill={pal.mid} />
      </Animated.View>
      {/* prednji plan (brdo s drvećem/cvijećem/kamenjem) miruje — pomjeraju se samo daleke planine */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <MountainLayer seed={n * 7 + 3} width={w} height={H} fill={pal.near} count={4} minH={look.near[0]} maxH={look.near[1]}
          trees={look.nearTrees} flowers={look.flowers && unlocked} rocks={look.rocks} treeFill={pal.tree} />
      </View>
      <View style={s.sceneLabel}>
        <View>
          <EtappeIcon n={n} size={36} locked={!unlocked} />
          {unlocked ? null : <View style={s.lock}><Ionicons name="lock-closed" size={10} color="#fff" /></View>}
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
export function Trail({ xs, row, cy, width, doneUpTo, color, land, unlocked }: {
  xs: number[]; row: number; cy: number; width: number; doneUpTo: number; color: LevelColor; land: Land; unlocked: boolean;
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
        // ukras prema predjelu: bor (dolina, šuma, obronak), cvijet (livada, alm, proplanak), kamen, snježni vrh
        if (land === 'tal' || land === 'wald' || land === 'hang') return <Path key={i} d={pine(dx, y + 18, 1)} fill={deco} opacity={0.35} />;
        if (land === 'wiese' || land === 'alm' || land === 'lichtung') return (
          <G key={i} opacity={0.45}>
            <Path d={`M${dx},${y + 16} L${dx},${y - 2}`} stroke={deco} strokeWidth={2.5} strokeLinecap="round" />
            {[0, 72, 144, 216, 288].map((a) => {
              const r = ((a - 90) * Math.PI) / 180;
              return <Circle key={a} cx={dx + Math.cos(r) * 5} cy={y - 6 + Math.sin(r) * 5} r={4} fill={deco} />;
            })}
            <Circle cx={dx} cy={y - 6} r={2.6} fill={unlocked ? '#F4D06F' : '#FFFFFF'} />
          </G>
        );
        if (land === 'fels') return <Path key={i} d={`M${dx - 18},${y + 16} L${dx - 10},${y} L${dx},${y - 6} L${dx + 12},${y + 2} L${dx + 18},${y + 16} Z`} fill={deco} opacity={0.3} />;
        return (
          <G key={i} opacity={0.4}>
            <Path d={`M${dx - 18},${y + 16} L${dx},${y - 12} L${dx + 18},${y + 16} Z`} fill={deco} />
            <Path d={`M${dx - 6},${y - 3} L${dx},${y - 12} L${dx + 6},${y - 3} L${dx + 2},${y - 5} L${dx},${y - 1} L${dx - 2},${y - 5} Z`} fill="#FFFFFF" />
          </G>
        );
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
  lock: { position: 'absolute', right: -3, bottom: -3, width: 18, height: 18, borderRadius: 9, backgroundColor: C.inkSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  sceneTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  sceneSub: { fontFamily: F.text, fontSize: 12, color: C.inkSoft },
  alt: { backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  altText: { fontFamily: F.bold, fontSize: 11, color: '#fff' },
});
