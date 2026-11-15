import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { tr } from '@/lib/i18n';
import { F } from '@/theme';

import { BRAND, BrandLockup } from './Logo';

/**
 * Ekran za učitavanje (poslije sistemskog splash ekrana): znak se podigne, ispod tri tačke „penju“.
 * U pozadini se za to vrijeme iscrta staza i pripremi zvuk. Kad je `hide`, ekran se izblijedi i javi `onDone`.
 * (Ugrađeni Animated, ne Reanimated: izlazne animacije Reanimateda na webu zapnu.)
 */
export function Loading({ hide, onDone }: { hide: boolean; onDone: () => void }) {
  const [rise] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
  }, [rise]);
  useEffect(() => {
    if (!hide) return;
    Animated.timing(fade, { toValue: 0, duration: 320, useNativeDriver: true }).start(() => onDone());
  }, [hide, fade, onDone]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.wrap, { opacity: fade }]} pointerEvents={hide ? 'none' : 'auto'}>
      {/* čisto bijelo, kao pozadina originalnog logoa */}
      <LinearGradient colors={['#FFFFFF', '#FFFFFF']} style={StyleSheet.absoluteFill} />
      <Animated.View style={{ alignItems: 'center', opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }}>
        <BrandLockup size={240} />
        {/* odmah ispod loga, podebljano, u dva reda */}
        <Text style={s.tag}>{tr('Discover the most frequent words of the Qur’an in the context of the verses')}</Text>
      </Animated.View>
      <View style={s.dots}>{[0, 1, 2].map((i) => <Dot key={i} i={i} />)}</View>
    </Animated.View>
  );
}

function Dot({ i }: { i: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(i * 160),
      Animated.timing(v, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 360, useNativeDriver: true }),
      Animated.delay((2 - i) * 160),
    ]));
    loop.start();
    return () => loop.stop();
  }, [i, v]);
  return (
    <Animated.View style={[s.dot, {
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }],
    }]} />
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 18, zIndex: 100, backgroundColor: '#FFFFFF' },
  dots: { flexDirection: 'row', gap: 8, height: 24, alignItems: 'flex-end' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: BRAND.green },
  tag: { fontFamily: F.bold, fontSize: 17, lineHeight: 24, color: BRAND.green, textAlign: 'center', marginTop: 6 },
});
