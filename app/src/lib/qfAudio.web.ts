import { useSyncExternalStore } from 'react';

import { QF_ALLOWED, QF_KEY, qfUrl, type QfState } from './qfAudio.shared';
import { loadItem, saveItem } from './storage';

/** Web preview: ništa se ne čuva, riječ se pušta direktno sa servera Quran Foundation (kad je uključeno). */
export const QF_STORES = false;

let state: QfState = { ready: false, on: false, asked: false, files: 0, pending: 0, failed: false };
const subs = new Set<() => void>();
const set = (x: Partial<QfState>) => { state = { ...state, ...x }; for (const f of subs) f(); };

export async function initQf() {
  if (state.ready) return;
  const choice = await loadItem(QF_KEY);
  set({ ready: true, on: QF_ALLOWED && choice === 'on', asked: !QF_ALLOWED || choice !== null });
}
export const qfUri = (loc: string): string | null => (state.on ? qfUrl(loc) : null);
export function dropQf(loc: string) { void loc; }
export function needQf(locs: string[], first = true) { void locs; void first; }
export const qfMissing = (locs: string[], files: number) => { void locs; void files; return 0; };
export async function setQf(on: boolean) {
  if (!QF_ALLOWED) return;
  await saveItem(QF_KEY, on ? 'on' : 'off');
  set({ on, asked: true });
}
export const qfBytes = (files: number) => { void files; return 0; };

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snapshot = () => state;
export const useQf = () => useSyncExternalStore(subscribe, snapshot, snapshot);
