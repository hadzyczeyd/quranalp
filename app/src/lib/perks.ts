/**
 * Niz dana (Wandertage): nenametljiv — jedan propušten dan se sam oprosti.
 * (Rang, XP, Rückenwind, Regenjacke i Wandernadeln su uklonjeni: sistem nagrada je u lib/rewards.ts.)
 */
import { addDays, today } from './srs';

/** Niz dana učenja; jedan propušten dan se ne računa kao prekid. (`shieldDays` = dani iz stare verzije sa štitom) */
export function streakOf(days: string[], shieldDays: string[] = [], t = today()): number {
  const set = new Set([...days, ...shieldDays]);
  let d = set.has(t) ? t : addDays(t, -1);
  let n = 0, gapUsed = false;
  for (;;) {
    if (set.has(d)) { n++; d = addDays(d, -1); continue; }
    if (!gapUsed && set.has(addDays(d, -1))) { gapUsed = true; d = addDays(d, -1); continue; }
    return n;
  }
}
