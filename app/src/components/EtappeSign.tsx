/**
 * Hinweistafel: drvena tabla na početku svake etape, s njenim simbolom i tekstom iz liste „20 Etappen“.
 * Posebne trake: „START“ (Tal), „50 % ERREICHT“ (Aussichtspunkt), „ZIEL“ (na vrhu, kraj igre).
 * Visina je stalna (SIGN_H), jer lista na početnom ekranu unaprijed računa visinu svake etape.
 */
import { StyleSheet, Text, View } from 'react-native';

import { F } from '@/theme';

import { EtappeIcon } from './EtappeIcon';

export const SIGN_H = 130;

const WOOD = '#E8C994';
const WOOD_EDGE = '#BE9059';
const WOOD_DARK = '#A57647';
const INK = '#4E3319';

export function EtappeSign({ n, kicker, text, ribbon, locked, a11y }: {
  n: number; kicker?: string; text: string; ribbon?: string; locked?: boolean; a11y?: string;
}) {
  return (
    <View style={[s.wrap, locked && { opacity: 0.62 }]} accessible accessibilityLabel={a11y ?? `${kicker ? `${kicker}. ` : ''}${ribbon ? `${ribbon}. ` : ''}${text}`}>
      <View style={[s.post, { left: '24%' }]} />
      <View style={[s.post, { right: '24%' }]} />
      <View style={s.board}>
        <View style={[s.plank, { top: 30 }]} />
        <View style={[s.plank, { top: 60 }]} />
        {[{ left: 6, top: 6 }, { right: 6, top: 6 }, { left: 6, bottom: 5 }, { right: 6, bottom: 5 }].map((pos, i) => <View key={i} style={[s.nail, pos]} />)}
        <EtappeIcon n={n} size={44} ring locked={locked} />
        <View style={{ flex: 1 }}>
          {kicker ? <Text style={s.kicker} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{kicker}</Text> : null}
          <Text style={[s.text, !kicker && s.textOnly]} numberOfLines={4}>{text}</Text>
        </View>
      </View>
      {/* traka (START, 50 % ERREICHT, ZIEL) visi ispod table, između stubova */}
      {ribbon ? (
        <View style={s.ribbon}><Text style={s.ribbonText}>{ribbon}</Text></View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { height: SIGN_H, alignItems: 'center' },
  post: { position: 'absolute', top: 60, bottom: 0, width: 9, borderRadius: 3, backgroundColor: WOOD_DARK },
  board: {
    position: 'absolute', top: 2, height: 100, width: '94%', maxWidth: 380, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: WOOD, borderColor: WOOD_EDGE, borderWidth: 2, borderBottomWidth: 5, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6,
    overflow: 'hidden',
  },
  plank: { position: 'absolute', left: 0, right: 0, height: 1.5, backgroundColor: 'rgba(150,100,50,0.16)' },
  nail: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(110,70,35,0.45)' },
  kicker: { fontFamily: F.bold, fontSize: 11.5, letterSpacing: 0.8, color: '#6B4423', textTransform: 'uppercase' },
  text: { fontFamily: F.medium, fontSize: 12.5, lineHeight: 16.5, color: INK, marginTop: 1 },
  // tabla etape (bez naslova, jer je ime etape već na sceni iznad): tekst krupniji
  textOnly: { fontSize: 14, lineHeight: 18.5, marginTop: 0 },
  ribbon: {
    position: 'absolute', top: 98, alignSelf: 'center', backgroundColor: '#2F5E3E', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 3,
    borderWidth: 2, borderColor: '#FBF7EE',
  },
  ribbonText: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1.2, color: '#FBF7EE' },
});
