/**
 * Nagrade (blage, bez kazni):
 * - XP (iskustvo) se samo skuplja i određuje RANG penjača.
 * - Dragulji (gems) se zarađuju lekcijama, dnevnim ciljem, ponavljanjem i značkama, a troše na perkove.
 * - Niz dana (streak) je nenametljiv: jedan propušten dan se sam oprosti, a štit čuva i više.
 */
import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

import { LESSONS, LEVELS } from '@/content';
import type { EtappeSymbol } from '@/theme';

import { addDays, daysBetween, today } from './srs';

type Icon = ComponentProps<typeof Ionicons>['name'];

export const RANKS: { xp: number; name: string; icon: Icon }[] = [
  { xp: 0, name: 'Trailhead', icon: 'footsteps' },
  { xp: 100, name: 'Hiker', icon: 'walk' },
  { xp: 300, name: 'Scrambler', icon: 'trail-sign' },
  { xp: 700, name: 'Climber', icon: 'trending-up' },
  { xp: 1500, name: 'Mountaineer', icon: 'triangle' },
  { xp: 3000, name: 'Alpinist', icon: 'snow' },
  { xp: 6000, name: 'Summiteer', icon: 'flag' },
  { xp: 10000, name: 'Guide of the Peaks', icon: 'compass' },
];

export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i];
  const next = RANKS[i + 1];
  return { ...cur, n: i + 1, next, progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1 };
}

/** Koliko dragulja donosi šta. */
export const GEMS = { lesson: 2, perfect: 1, dailyGoal: 3, review: 2, camp: 3 } as const;
export const DAILY_GOALS = [20, 30, 50, 80] as const;

export interface BadgeStats {
  words: number; completed: number; streak: number; perfect: number; recognized: number; reviews: number; levelsDone: number; camps: number;
}
/** title/desc su engleski ključevi za tr(); `vars` popunjava {n} u opisu */
/** `symbol`: znak etape/odmorišta iz liste umjesto Ionicons ikone */
export interface Badge { id: string; icon: Icon; symbol?: EtappeSymbol; title: string; desc: string; vars?: Record<string, number>; gems: number; ok: (s: BadgeStats) => boolean }

export const BADGES: Badge[] = [
  { id: 'first', icon: 'footsteps', title: 'First step', desc: 'Finish your first lesson', gems: 5, ok: (s) => s.completed >= 1 },
  { id: 'w10', icon: 'book', title: '10 words', desc: 'Learn 10 words', gems: 5, ok: (s) => s.words >= 10 },
  { id: 'w50', icon: 'book', title: '50 words', desc: 'Learn 50 words', gems: 10, ok: (s) => s.words >= 50 },
  { id: 'w100', icon: 'library', title: '100 words', desc: 'Learn 100 words', gems: 15, ok: (s) => s.words >= 100 },
  { id: 'w250', icon: 'library', title: '250 words', desc: 'Learn 250 words', gems: 20, ok: (s) => s.words >= 250 },
  { id: 'w500', icon: 'school', title: '500 words', desc: 'Learn 500 words', gems: 30, ok: (s) => s.words >= 500 },
  { id: 'wall', icon: 'school', title: 'Every word', desc: 'Learn all {n} words', vars: { n: LESSONS.length }, gems: 50, ok: (s) => s.words >= LESSONS.length },
  { id: 's3', icon: 'flame', title: 'Warming up', desc: '3-day streak', gems: 5, ok: (s) => s.streak >= 3 },
  { id: 's7', icon: 'flame', title: 'One week', desc: '7-day streak', gems: 10, ok: (s) => s.streak >= 7 },
  { id: 's30', icon: 'flame', title: 'One month', desc: '30-day streak', gems: 25, ok: (s) => s.streak >= 30 },
  { id: 's100', icon: 'flame', title: '100 days', desc: '100-day streak', gems: 50, ok: (s) => s.streak >= 100 },
  { id: 'p10', icon: 'star', title: 'Sharp eye', desc: '3 stars in 10 lessons', gems: 10, ok: (s) => s.perfect >= 10 },
  { id: 'r25', icon: 'eye', title: 'Context reader', desc: 'Recognize 25 words in a new verse', gems: 15, ok: (s) => s.recognized >= 25 },
  { id: 'rev10', icon: 'refresh', title: 'Steady climber', desc: 'Finish 10 reviews', gems: 10, ok: (s) => s.reviews >= 10 },
  // etape i odmorišta iz liste „20 Etappen“: poslije Etappe 1 Rastplatz, poslije 5 Waldhütte, poslije 10 Aussichtspunkt
  { id: 'l1', icon: 'flag', symbol: 'grass', title: 'First rest stop', desc: 'Complete level 1', gems: 10, ok: (s) => s.levelsDone >= 1 },
  { id: 'l5', icon: 'flag', symbol: 'hut', title: 'Forest hut', desc: 'Complete 5 levels', gems: 20, ok: (s) => s.levelsDone >= 5 },
  { id: 'l10', icon: 'triangle', symbol: 'binoculars', title: 'Lookout', desc: 'Complete 10 levels', gems: 40, ok: (s) => s.levelsDone >= 10 },
  { id: 'camp10', icon: 'walk', symbol: 'hiker', title: 'Seasoned hiker', desc: 'Finish 10 camps', gems: 15, ok: (s) => s.camps >= 10 },
  { id: 'summit', icon: 'trophy', symbol: 'flag', title: 'Summit', desc: 'Complete all {n} levels', vars: { n: LEVELS.length }, gems: 100, ok: (s) => s.levelsDone >= LEVELS.length },
];
export const badgeById = (id: string) => BADGES.find((b) => b.id === id);

export interface Perk { id: 'shield' | 'boost'; icon: Icon; title: string; desc: string; cost: number; max?: number }
export const PERKS: Perk[] = [
  { id: 'shield', icon: 'shield-checkmark', title: 'Streak shield', desc: 'Keeps your streak safe on days you can’t study. Used automatically. You can hold 2.', cost: 15, max: 2 },
  { id: 'boost', icon: 'flash', title: 'Double XP', desc: 'Your next 3 lessons give double XP.', cost: 20 },
];
export const BOOST_LESSONS = 3;

/** Niz dana: učenje ili dan sačuvan štitom; jedan propušten dan se ne računa kao prekid. */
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

/**
 * Štitovi se troše sami: za propuštene dane između zadnjeg dana učenja i jučer.
 * Jedan propušten dan je ionako oprošten, pa se štit troši tek kad bi niz zaista pukao.
 */
export function shieldsToUse(days: string[], shieldDays: string[], shields: number, t = today()): string[] {
  if (!shields || !days.length) return [];
  const all = [...days, ...shieldDays].sort();
  const last = all[all.length - 1];
  const missed = daysBetween(last, t) - 1; // dani bez učenja, ne računajući danas
  if (missed < 2) return [];
  const need = missed - 1; // jedan dan pokriva oproštaj
  if (need > shields) return [];
  return Array.from({ length: need }, (_, i) => addDays(last, i + 1));
}
