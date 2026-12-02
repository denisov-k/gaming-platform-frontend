import { useEffect, useSyncExternalStore } from 'react';
import PromoService, { type DailyBoxState } from '@/services/Promo';

// The box of the day (backend controllers/DailyBox): whether today's is still
// closed, and what the last one held. One value for the whole app: the mark
// on the promo tab and the box itself read the same thing.
let state: DailyBoxState | null = null;
let loadedFor: number | null = null;
const listeners = new Set<() => void>();

export function setDailyBox(next: DailyBoxState | null) {
  state = next;
  listeners.forEach((listener) => listener());
}

export function refreshDailyBox(): Promise<void> {
  return PromoService.getDailyBox()
    .then((next) => setDailyBox(next))
    .catch(() => undefined);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// userId: the signed-in player; null while signed out.
export function useDailyBox(userId: number | null | undefined) {
  const value = useSyncExternalStore(subscribe, () => state, () => null);

  useEffect(() => {
    if (!userId) {
      loadedFor = null;
      setDailyBox(null);
      return;
    }
    if (loadedFor === userId) return;
    loadedFor = userId;
    void refreshDailyBox();
  }, [userId]);

  return value;
}
