import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Montserrat_400Regular, Montserrat_600SemiBold, Montserrat_700Bold, useFonts } from '@expo-google-fonts/montserrat';
import { getLoadedFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { Tutorial } from '@/components/Tutorial';
import { warmUpSound } from '@/components/usePlayer';
import { Welcome } from '@/components/Welcome';
import { ProgressProvider, useProgress } from '@/lib/progress';
import { initQf } from '@/lib/qfAudio';
import { loadItem, saveItem } from '@/lib/storage';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync();

// logo s podnaslovom ostaje dovoljno dugo da se može pročitati (želja korisnika)
const MIN_LOADING_MS = 6000;
// Android APK ima fontove ugrađene pri buildu (expo-font plugin u app.json) — ne učitavaju se ponovo pri pokretanju.
// Expo Go, web i iOS ih učitavaju ovdje.
const FONTS = { AmiriQuran_400Regular, Montserrat_400Regular, Montserrat_600SemiBold, Montserrat_700Bold };
const embedded = (() => { try { return getLoadedFonts().includes('AmiriQuran_400Regular'); } catch { return false; } })();

/** vodič je pogledan (jednom po telefonu, ne po profilu) */
const GUIDE_KEY = 'qa/tour';

function Root() {
  const { ready, profile, completed } = useProgress();
  const [fontsLoaded, fontError] = useFonts(embedded ? {} : FONTS);
  const [guide, setGuide] = useState<'?' | 'show' | 'done'>('?');
  useEffect(() => { loadItem(GUIDE_KEY).then((x) => setGuide(x ? 'done' : 'show'), () => setGuide('show')); }, []);
  // ažuriranje: ko je već učio, ne dobija vodič ni kasnije (npr. poslije „Von vorne beginnen“)
  const learned = completed.length > 0;
  useEffect(() => { if (learned) void saveItem(GUIDE_KEY, '1'); }, [learned]);
  const loaded = ready && guide !== '?' && (fontsLoaded || !!fontError);
  const [loading, setLoading] = useState<'show' | 'hide' | 'gone'>('show');
  useEffect(() => { void initQf(); }, []); // preuzeti snimci riječi (ako su uključeni)
  useEffect(() => {
    if (!loaded) return;
    void SplashScreen.hideAsync();
    warmUpSound(); // jedan plejer za cijelu aplikaciju, napravljen dok traje ekran za učitavanje
    const t = setTimeout(() => setLoading('hide'), MIN_LOADING_MS);
    return () => clearTimeout(t);
  }, [loaded]);
  if (!loaded) return null;
  return (
    <>
      <StatusBar style="dark" />
      {/* ispod ekrana za učitavanje ništa se ne prikazuje (na Androidu se logo s Welcome ekrana vidio iznad njega — dva logoa);
          sadržaj se pojavi tek kad ekran za učitavanje počne nestajati */}
      {/* prvo pokretanje: dobrodošlica i profil → vodič → put. Ko već uči (ažuriranje), ne dobija vodič sam od sebe. */}
      {loading === 'show' ? null : !profile ? <Welcome />
        : guide === 'show' && !learned ? <Tutorial first onDone={() => { setGuide('done'); void saveItem(GUIDE_KEY, '1'); }} />
        : <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade', animationDuration: 180 }} />}
      {loading !== 'gone' && <Loading hide={loading === 'hide'} onDone={() => setLoading('gone')} />}
    </>
  );
}

export default function Layout() {
  return (
    <ProgressProvider>
      <Root />
    </ProgressProvider>
  );
}
