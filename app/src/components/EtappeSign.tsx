/**
 * Hinweistafel: drvena tabla na početku svake etape — samo simbol pejzaža i redni broj („Etappe 3“).
 * Posebne trake: „START“ (Tal), „50 % ERREICHT“ (Aussichtspunkt), „ZIEL“ (na vrhu, kraj igre).
 * Visina je stalna (SIGN_H), jer lista na početnom ekranu unaprijed računa visinu svake etape.
 */
import { StyleSheet, Text, View } from 'react-native';

import { F } from '@/theme';

import { EtappeIcon } from './EtappeIcon';

export const SIGN_H = 104;

const WOOD = '#E8C994';
const WOOD_EDGE = '#BE9059';
const WOOD_DARK = '#A57647';
const INK = '#4E3319';

export function EtappeSign({ n, title, ribbon, locked, a11y }: {
  n: number; title: string; ribbon?: string; locked?: boolean; a11y?: string;
}) {
  return (
    <View style={[s.wrap, locked && { opacity: 0.62 }]} accessible accessibilityLabel={a11y ?? `${title}${ribbon ? `. ${ribbon}` : ''}`}>
      <View style={s.posts}>
        <View style={s.post} />
        <View style={s.post} />
      </View>
      <View style={s.board}>
        <View style={s.plank} />
        {[{ left: 6, top: 6 }, { right: 6, top: 6 }, { left: 6, bottom: 5 }, { right: 6, bottom: 5 }].map((pos, i) => <View key={i} style={[s.nail, pos]} />)}
        <EtappeIcon n={n} size={46} ring locked={locked} />
        <Text style={s.title} numberOfLines={1}>{title}</Text>
      </View>
      {/* traka (START, 50 % ERREICHT, ZIEL) visi ispod table, između stubova */}
      {ribbon ? (
        <View style={s.ribbon}><Text style={s.ribbonText}>{ribbon}</Text></View>
      ) : null}
    </View>
  );
}

/** Mala drvena tabla za gornju traku početnog ekrana: znak i broj trenutne etape. */
export function EtappeMiniSign({ n, label }: { n: number; label: string }) {
  return (
    <View style={s.mini} accessible accessibilityLabel={label}>
      <EtappeIcon n={n} size={22} ring />
      <Text style={s.miniText}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  mini: {
    flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingLeft: 5, paddingRight: 10,
    backgroundColor: WOOD, borderColor: WOOD_EDGE, borderWidth: 1.5, borderBottomWidth: 3, borderRadius: 9,
  },
  miniText: { fontFamily: F.bold, fontSize: 14, color: INK },
  wrap: { height: SIGN_H, alignItems: 'center' },
  posts: { position: 'absolute', top: 40, bottom: 0, width: 150, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22 },
  post: { width: 9, borderRadius: 3, backgroundColor: WOOD_DARK },
  board: {
    position: 'absolute', top: 2, height: 68, minWidth: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    backgroundColor: WOOD, borderColor: WOOD_EDGE, borderWidth: 2, borderBottomWidth: 5, borderRadius: 14, paddingHorizontal: 18,
    overflow: 'hidden',
  },
  plank: { position: 'absolute', left: 0, right: 0, top: 30, height: 1.5, backgroundColor: 'rgba(150,100,50,0.16)' },
  nail: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(110,70,35,0.45)' },
  title: { fontFamily: F.bold, fontSize: 22, color: INK },
  ribbon: {
    position: 'absolute', top: 64, alignSelf: 'center', backgroundColor: '#2F5E3E', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 3,
    borderWidth: 2, borderColor: '#FBF7EE',
  },
  ribbonText: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1.2, color: '#FBF7EE' },
});
