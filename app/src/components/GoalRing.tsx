import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { C } from '@/theme';

/** Krug dnevnog cilja (XP danas / cilj). Pun krug = cilj ispunjen. */
export function GoalRing({ value, goal, size = 46 }: { value: number; goal: number; size?: number }) {
  const sw = 5;
  const r = (size - sw) / 2;
  const len = 2 * Math.PI * r;
  const t = Math.min(1, goal ? value / goal : 0);
  const done = t >= 1;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.line} strokeWidth={sw} fill={done ? C.okSoft : '#fff'} />
        {t > 0 && (
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={done ? C.ok : '#2D64A8'} strokeWidth={sw} fill="none"
            strokeDasharray={`${len * t} ${len}`} strokeLinecap="round" />
        )}
      </Svg>
      <Ionicons name={done ? 'checkmark' : 'trending-up'} size={size * 0.42} color={done ? C.ok : '#2D64A8'} />
    </View>
  );
}
