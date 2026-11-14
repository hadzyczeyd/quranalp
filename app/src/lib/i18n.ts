/**
 * Tekst sučelja s popunjavanjem `{n}` iz `vars`. Svi tekstovi prolaze kroz tr(), pa se aplikacija
 * lako prevodi (njemačka verzija je posebna aplikacija koja ovdje dodaje svoj rječnik).
 */
export function tr(s: string, vars?: Record<string, string | number>): string {
  const out = s;
  return vars ? out.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : out;
}

/** Jednina/množina: tn(n, '{n} word', '{n} words'). */
export const tn = (n: number, one: string, many: string) => tr(n === 1 ? one : many, { n });
