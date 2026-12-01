import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

/**
 * Gipfel: preostali Bergkristalle padaju kao kiša (najviše 60 kapi na ekranu, da telefon ne uspori).
 * Samo ukras: ne prima dodire.
 */
export function CrystalRain({ count }: { count: number }) {
  const { width, height } = useWindowDimensions();
  const [drops] = useState(() => Array.from({ length: Math.max(0, Math.min(60, count)) }, () => ({
    x: Math.random(), delay: Math.random() * 2500, duration: 2200 + Math.random() * 1800, size: 18 + Math.random() * 16,
  })));
  if (!drops.length) return null;
  return (
    // zIndex + elevation: na Androidu kartice i dugmad s elevation inače prekriju kišu
    <View style={[StyleSheet.absoluteFill, { zIndex: 50, elevation: 50 }]} pointerEvents="none">
      {drops.map((d, i) => <Drop key={i} {...d} width={width} height={height} />)}
    </View>
  );
}

function Drop({ x, delay, duration, size, width, height }: { x: number; delay: number; duration: number; size: number; width: number; height: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    // pada 3 puta, pa ostane mirno (ne ometa čitanje)
    y.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.in(Easing.quad) }), 3, false));
    return () => cancelAnimation(y);
  }, [y, delay, duration]);
  const style = useAnimatedStyle(() => ({
    opacity: y.value > 0 && y.value < 1 ? 1 : 0,
    transform: [{ translateY: -size * 2 + y.value * (height + size * 3) }, { rotate: `${y.value * 240}deg` }],
  }));
  return (
    <Animated.Text style={[s.drop, { left: x * (width - size), fontSize: size }, style]}>💎</Animated.Text>
  );
}

const s = StyleSheet.create({ drop: { position: 'absolute', top: 0 } });
