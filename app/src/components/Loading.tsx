import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { tr } from '@/lib/i18n';
import { C, F } from '@/theme';

import { ArabicText } from './ArabicText';
import { Logo } from './Logo';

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
      <LinearGradient colors={['#DCEFFC', C.bg, '#FFFFFF']} style={StyleSheet.absoluteFill} />
      <Animated.View style={{ opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }}>
        <Logo size={150} />
      </Animated.View>
      <Text style={s.brand}>Handhold <Text style={s.sub}>Darajah</Text></Text>
      <ArabicText size={26} style={{ color: C.pri, marginTop: -12 }}>دَرَجَة</ArabicText>
      <View style={s.dots}>{[0, 1, 2].map((i) => <Dot key={i} i={i} />)}</View>
      <Text style={s.tag}>{tr('Understand the words of the Qur’an, one step at a time')}</Text>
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
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 14, zIndex: 100, backgroundColor: C.bg },
  brand: { fontFamily: F.bold, fontSize: 30, color: C.pri, marginTop: 8 },
  sub: { fontFamily: F.medium, color: C.inkSoft },
  dots: { flexDirection: 'row', gap: 8, height: 24, alignItems: 'flex-end' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.pri },
  tag: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, textAlign: 'center', paddingHorizontal: 40, position: 'absolute', bottom: 60 },
});
